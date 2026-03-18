import { Flex, Input, Form, Button, Card, Space, Image, Typography } from 'antd';
import React from 'react';
import handleSignIn from '../../Utils/Auth/SignIn';
import bgLogin from '../../assets/images/logo/login-bg-bengkel.jpg';
import logoBengkel from '../../assets/images/logo/logo-bengkel-black.png';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Swal from 'sweetalert2';
import { UserOutlined, LockOutlined, EyeInvisibleOutlined, EyeTwoTone } from '@ant-design/icons';

const { Text } = Typography;

const SignIn = () => {
    const handleOnSubmit = async (values) => {
        try {
            await handleSignIn(values);
        } catch (error) {
            console.error('Error Login:', error);
        }
    };

    return (
        <>
            <Flex
                align="center"
                justify="center"
                style={{
                    height: '100vh',
                    backgroundImage: `url(${bgLogin})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                }}
            >
                <Card style={{ boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.1)' }}>
                    <Flex align="center" justify="center">
                        <Image
                            src={logoBengkel}
                            height={130}
                            width={140}
                            preview={false}
                            alt="logo-login"
                        />
                    </Flex>
                    <br />
                    <Flex align="center" justify="center">
                        <Text strong style={{ fontSize: '20px', fontWeight: 'bold' }}>
                            LOGIN
                        </Text>
                    </Flex>
                    <Form onFinish={handleOnSubmit} layout="vertical" style={{ width: '300px' }}>
                        <Form.Item
                            label={<Text style={{ fontSize: '17px' }}>Username</Text>}
                            name="username"
                            rules={[
                                {
                                    required: true,
                                    message: (
                                        <Text style={{ fontSize: '14px', color: 'red' }}>
                                            Please input your Username!
                                        </Text>
                                    ),
                                },
                            ]}
                        >
                            <Input
                                prefix={<UserOutlined className="site-form-item-icon" />}
                                placeholder="Username"
                                size="large"
                                autoFocus
                            />
                        </Form.Item>
                        <Form.Item
                            label={<Text style={{ fontSize: '17px' }}>Password</Text>}
                            name="password"
                            rules={[
                                {
                                    required: true,
                                    message: (
                                        <Text style={{ fontSize: '14px', color: 'red' }}>
                                            Please input your Password!
                                        </Text>
                                    ),
                                },
                            ]}
                        >
                            <Input.Password
                                prefix={<LockOutlined className="site-form-item-icon" />}
                                placeholder="Password"
                                size="large"
                            />
                        </Form.Item>
                        <Form.Item>
                            <Space direction="vertical" style={{ width: '100%' }}>
                                <Button type="primary" htmlType="submit" style={{ width: '100%' }}>
                                    Sign In
                                </Button>
                            </Space>
                        </Form.Item>
                    </Form>
                </Card>
            </Flex>
        </>
    );
};

export default SignIn;
