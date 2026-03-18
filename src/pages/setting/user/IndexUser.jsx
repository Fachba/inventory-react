import React, { memo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ListUser from './component/ListUser';
import DetailUser from './component/DetailUser';
import { useMenuFullScreen, useBreadcrumb } from '../../../layout/AppContext';
import { Typography } from 'antd';

const { Text } = Typography;

const IndexUser = memo(function IndexUser() {
    const navigate = useNavigate();
    const { setBreadcrumbItems } = useBreadcrumb();
    const { setMenuFullScreen } = useMenuFullScreen();

    const [actionMode, setActionMode] = useState('list');
    const [selectedData, setSelectedData] = useState(null);
    const [readOnly, setReadOnly] = useState(false);
    const [showModal, setShowmodal] = useState(false);

    const setMode = (param) => {
        setShowmodal(true);
        switch (param) {
            case 'add':
                setReadOnly(false);
                break;

            case 'edit':
                setReadOnly(false);
                break;

            case 'preview':
                setReadOnly(true);
                break;

            default:
                setShowmodal(false);
                break;
        }
        setActionMode(param);
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            setMenuFullScreen('user');
            setBreadcrumbItems([
                { title: <Text strong style={{ fontSize: '18px' }}>• Setting</Text> },
                { title: <Text strong style={{ fontSize: '18px' }}>User</Text> }
            ]);
        } else {
            navigate('/signin');
        }
    }, []);

    return (
        <React.Fragment>
            <ListUser
                actionMode={actionMode}
                setActionMode={setMode}
                selectedData={selectedData}
                setSelectedData={setSelectedData}
                readOnly={readOnly}
            />
            <DetailUser
                setActionMode={setMode}
                selectedData={selectedData}
                setSelectedData={setSelectedData}
                readOnly={readOnly}
                showModal={showModal}
                actionMode={actionMode}
            />
        </React.Fragment>
    );
});

export default IndexUser;
