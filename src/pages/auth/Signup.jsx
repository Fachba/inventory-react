import { Flex, Input, Form, Button, Card, Space, Image } from 'antd'
import React from 'react'
// import handleSignIn from '../../Utils/Auth/SignIn';
import sypiu_ggcp from 'assets/sypiu_ggcp.jpg';
import {useNavigate} from "react-router-dom";

const SignUp = () => {

  const [captchaSvg, setCaptchaSvg] = React.useState('');
  const [userInput, setUserInput] = React.useState('');
  const [message, setMessage] = React.useState('');

  const navigate = useNavigate();
  // let url = `${import.meta.env.VITE_API_SERVER}/users`;

  React.useEffect(() => {
    fetchCaptcha();
  }, []);

  // Fetch the CAPTCHA SVG from the backend
  const fetchCaptcha = async () => {
    try {
        const response = await fetch('http://localhost:9528/generate-captcha');
        const data = await response.text();
        setCaptchaSvg(data);
    } catch (error) {
        console.error('Error fetching CAPTCHA:', error);
    }
  };

  const handleOnSubmt = async (e) => {
    // console.log('Received values of form: ', e);
    // await handleSignIn(e);
    e.preventDefault();

    try {
        const response = await fetch('http://localhost:5000/verify-captcha', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userInput }),
        });

        const data = await response.json();
        if (data.success) {
            setMessage('CAPTCHA verified successfully!');
        } else {
            setMessage('CAPTCHA verification failed. Try again.');
            fetchCaptcha(); // Refresh CAPTCHA on failure
        }
    } catch (error) {
        console.error('Error verifying CAPTCHA:', error);
        setMessage('An error occurred. Please try again.');
    }

    setUserInput(''); // Clear the input field    
  }
  
  const moveToSignin = (e) => {
    // e.preventDefault();
    navigate("/signin")
  }

  return (
    <>

      <Flex 
        align='center' 
        justify='center' 
        // vertical 
        style={{ 
          height: '100vh',
          // marginTop: '10vh',
          // backgroundImage: `url('https://via.placeholder.com/300')`,
          backgroundImage: `url(${sypiu_ggcp})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <Card
          style={{
            boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.1)',
          }}
        >
          <Flex align='center' justify='center'>
            <Image src='/vite.svg' height={150} width={150} preview={false} alt='signin' />
          </Flex>
          <br />
          <Form
            onFinish={handleOnSubmt}
            layout='vertical'
            style={{ width: '250px' }}
          >

            <Form.Item label="Email" name="email"
              rules={[
                {
                  required: true,
                  type: 'email'
                },
              ]}
            >
              <Input placeholder='email' size='large' />
            </Form.Item>

            <Form.Item label="Password" name="password"
              rules={[
                {
                  required: true,
                  message: 'Please input your password!'
                },
              ]}
            >
              <Input.Password placeholder='password' size='large' />
            </Form.Item>
            <div dangerouslySetInnerHTML={{ __html: captchaSvg }} />

            <Form.Item label="Captcha" name="captcha"
              rules={[
                {
                  required: true,
                  type: 'text'
                },
              ]}
            >
              <Input placeholder='Enter CAPTCHA text' size='large' />
            </Form.Item>

            {/* <input
              type="text"
              placeholder="Enter CAPTCHA text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
            /> */}

            <Form.Item>
              <Space direction='vertical' style={{ width: '100%' }}>
                <Button type="primary" htmlType="submit" style={{ width: '100%' }}>
                  Registrasi
                </Button>
              </Space>
            </Form.Item>

          </Form>
          <Button 
            type="primary" 
            htmlType="submit" 
            style={{ width: '100%' }}
            onClick={() => moveToSignin()}
          >
            Sign In
          </Button>
        </Card>
      </Flex>
    </>
  )
}

export default SignUp
