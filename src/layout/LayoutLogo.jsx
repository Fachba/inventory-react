import { Image } from 'antd';
import logoBengkel from '../assets/images/logo/logo-bengkel-white.png';
import React from 'react';

const LayoutLogo = () => {
    return (
        <div
            style={{
                margin: '2rem auto',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: '#001529',
                padding: '0.5rem',
                borderRadius: '0.5rem',
            }}
        >
            <Image
                src={logoBengkel}
                alt="logo"
                height={145}
                width={155}
                preview={false}
                style={{
                    filter: 'drop-shadow(0 0 3px rgba(0, 0, 0, 0.2))',
                }}
            />
        </div>
    );
};

export default LayoutLogo;