import React from 'react';
import { Layout, theme, Space, Typography, Breadcrumb, Button, Row, Col } from 'antd';
import { UserOutlined, ArrowLeftOutlined, FullscreenOutlined, LogoutOutlined } from '@ant-design/icons';
import handleLogOut from '../Utils/Auth/Logout';
import { useFullScreen, useBreadcrumb, useMenuFullScreen } from './AppContext';
import { decryptData } from '../components/Global/Formatter';
import { useNavigate } from 'react-router-dom';
import DateRealTime from '../components/Global/DateRealTime';

const { Link, Text } = Typography;
const { Header } = Layout;

const LayoutHeader = () => {
    const { breadcrumbItems } = useBreadcrumb();
    const { isFullScreen, setIsFullScreen } = useFullScreen();
    const { menuFullScreen, setMenuFullScreen } = useMenuFullScreen();
    const navigate = useNavigate();
    const {
        token: { colorBgContainer, colorBorder, colorText },
    } = theme.useToken();

    // Ambil data user dari localStorage dan dekripsi
    const sessionData = localStorage.getItem('session');
    const username = localStorage.getItem('username');
    const fullname = localStorage.getItem('fullname');
    const userData = sessionData ? decryptData(sessionData) : null;
    // console.log(userData);

    const roleName = userData?.user?.approval || userData?.user?.partner_name || 'Guest';

    const userName = userData?.user?.name || userData?.user?.username || 'User';

    const handleFullScreen = ()=>{
        setIsFullScreen((prev) => !prev);
    };
    return (
        <>
            {!isFullScreen && (
                <Header
                    style={{
                        background: colorBgContainer,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        rowGap: 10,
                        paddingTop:10,
                        paddingBottom: 10,
                        paddingLeft: 20,
                        paddingRight: 20,
                        // minHeight: 10,
                        boxSizing: 'border-box',
                        boxShadow: '5px 0 10px rgba(0, 0, 0, 0.4)'
                    }}
                >
                    <div style={{display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 12}}>
                        <Text style={{color: '#001529', fontSize: 26, fontWeight: 'bold', whiteSpace: 'nowrap'}}>
                            Bengkel POS APP
                        </Text>
                    </div>

                    <div style={{display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 12}}>
                        <DateRealTime/>
                    </div>
                    <div style={{display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10}}>
                        <Button style={{display: 'flex', alignItems: 'center', background: '#f5f5f5', border: `1px solid ${colorBorder}`, borderRadius: 6, padding: '4px 12px'}}>
                            <UserOutlined style={{ fontSize: 16, color: colorText }} />
                            <Text style={{ marginLeft: 8, color: colorText }} strong>
                                {username}
                            </Text>
                        </Button>
                        <Link
                            onClick={() => {
                                handleLogOut();
                                navigate('/signin');
                            }}
                            aria-label="Log out from the application"
                            style={{
                                color: '#FFFFFF',
                                fontWeight: 500,
                                whiteSpace: 'nowrap',
                                border: '1px solid #D40000',
                                padding: '5px 10px 5px 10px',
                                borderRadius: '5px',
                                backgroundColor: '#D40000'
                            }}
                        >
                            <LogoutOutlined style={{fontSize:'16px', marginRight:'5px', fontWeight: 400,}}/>
                            Logout
                        </Link>
                    </div>
                </Header>
            )}

            <Row justify={'space-between'}>
                <Col xs={12} sm={12} md={12} lg={12} xl={12}>
                    <div style={{ width: '100%', maxWidth: '100%', textAlign: 'left' }}>
                        <Breadcrumb
                            style={{
                                marginLeft: '20px',
                                marginTop: '15px',
                                marginBottom: '1px',
                            }}
                            items={breadcrumbItems || []}
                            separator={
                                <span style={{ 
                                    fontSize: '18px',  // Atur ukuran font di sini
                                    fontWeight: 500,
                                    color: '#000000',
                                    // margin: '0 8px'
                                }}>
                                    /
                                </span>
                            }
                        />
                    </div>
                </Col>
                <Col xs={12} sm={12} md={12} lg={12} xl={12}>
                    {menuFullScreen === 'orderitem' && (
                        <div style={{ width: '100%', maxWidth: '100%', textAlign: 'right' }}>
                            <Button onClick={()=>handleFullScreen()} icon={isFullScreen ? <ArrowLeftOutlined className='fontButton'/> : <FullscreenOutlined className='fontButton'/>} style={{ marginRight: '15px', marginTop: '15px', marginBottom: '1px' }}>
                                {isFullScreen ? 'Kembali' : 'Full Screen'}
                            </Button>
                        </div>
                    )}
                </Col>
            </Row>
        </>
    );
};

export default LayoutHeader;
