import io
import json
import os
import tempfile
import unittest
from unittest.mock import patch
from wsgiref.util import setup_testing_defaults

from server import create_app


class ServiceTest(unittest.TestCase):
    origin = 'https://portfolio.example'

    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.path = os.path.join(directory.name, 'private.db')
        with patch.dict(os.environ, {
            'PORTFOLIO_DB': self.path, 'SMTP_FROM': 'sender@example.org',
            'SMTP_HOST': 'smtp.example.org', 'SMTP_USER': 'demo',
            'SMTP_PASSWORD': 'mock', 'AI_URL': 'https://example.org/chat', 'AI_MODEL': 'demo'
        }, clear=True):
            self.app = create_app(self.origin)

    def request(self, action, origin=None, **data):
        payload = json.dumps(data).encode()
        env = {'REQUEST_METHOD':'POST','PATH_INFO':'/api/'+action,'HTTP_ORIGIN':origin or self.origin,
               'CONTENT_LENGTH':str(len(payload)),'CONTENT_TYPE':'application/json',
               'wsgi.input':io.BytesIO(payload)}
        setup_testing_defaults(env)
        result = []
        body = b''.join(self.app(env,lambda status,headers: result.append(status.split()[0])))
        return int(result[0]),json.loads(body)

    @patch('portfolio_api.smtplib.SMTP_SSL')
    def test_contact(self, smtp):
        params = {'question':'Hello','reply':'candidate@example.org'}
        self.assertEqual(self.request('contact', origin='https://other.example', **params)[0],403)
        self.assertEqual(self.request('contact',question='Hi',reply='bad\n@example.org')[0],400)
        smtp.assert_not_called()
        self.assertEqual(self.request('contact',**params)[0],201)
        client = smtp.return_value.__enter__.return_value
        message = client.send_message.call_args.args[0]
        self.assertEqual(message['To'],'nvs99bn@gmail.com')
        self.assertEqual(message['Reply-To'],params['reply'])
        client.send_message.side_effect = OSError()
        self.assertEqual(self.request('contact',**params)[0],502)
        self.request('contact',**params)
        self.assertEqual(self.request('contact',**params)[0],429)

    @patch('portfolio_api.generate',return_value='Kiểm tra điều chỉnh chấm công.')
    def test_sourced_questions(self, generate):
        status,response=self.request('assistant',question='Chấm công và tiền lương',lang='vi')
        self.assertEqual(status,200)
        self.assertEqual(response['sources'][0],'hr-payroll')
        self.assertEqual(generate.call_args.args[-1][0]['facts'][0],'Chấm công và tính lương')
        self.assertEqual(self.request('assistant',question='astronomy')[1],{'sources':[]})
        generate.assert_called_once()
        self.assertEqual(self.request('assistant',question='A'*161)[0],400)

    def test_totals(self):
        import sqlite3
        for _ in range(2):
            self.assertEqual(self.request('events',event='view',target='manufacturing')[0],200)
        self.assertEqual(self.request('events',event='view',target='personal text')[0],400)
        with sqlite3.connect(self.path) as conn:
            self.assertEqual(conn.execute('SELECT action,target,count FROM totals').fetchall(),[('view','manufacturing',2)])
        conn.close()
