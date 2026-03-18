import { Button, ConfigProvider } from "antd";

const AppButtonCancel = (props)=>{
    return(
        <ConfigProvider
            theme={{
                token: { colorBgContainer: '#d7d9f7' },
                components: {
                    Button: {
                        // defaultBg: '#4b56fa',
                        // defaultColor: '#FFFFFF',
                        // defaultBorderColor: '#4b56fa',
                        // defaultHoverColor: '#4b56fa',
                        // defaultHoverBorderColor: '#4b56fa',
                        // defaultHoverBg: '#d7d9f7'


                        defaultBg: '#FFFFFF',
                        defaultColor: '#4b56fa',
                        defaultBorderColor: '#4b56fa',
                        defaultHoverColor: '#4b56fa',
                        defaultHoverBorderColor: '#4b56fa',
                        defaultHoverBg: '#f2f3fc'
                    },
                },
            }}
        >
            <Button onClick={props.onClick} icon={props.icon} className='fontButton'>
                {props.label}
            </Button>
        </ConfigProvider>
    );
};

export default AppButtonCancel;