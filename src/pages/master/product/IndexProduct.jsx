import React, { memo, useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ListProduct from './component/ListProduct';
import { useMenuFullScreen, useBreadcrumb } from '../../../layout/AppContext';
import { Typography } from 'antd';

const { Text } = Typography;

const IndexProduct = memo(function IndexProduct() {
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

    const { id } = useParams();

    const showPassDetail = (param) => {
        setSelectedData((prev) => ({
            ...prev,
            product_id: param ?? null,
        }));
        setMode('edit');
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            setMenuFullScreen('product');
            setBreadcrumbItems([
                { title: <Text strong style={{ fontSize: '18px' }}>• Master</Text> },
                { title: <Text strong style={{ fontSize: '18px' }}>Barang</Text> }
            ]);

            if (id && id != 0) showPassDetail(id);
        } else {
            navigate('/signin');
        }
    }, []);

    return (
        <React.Fragment>
            <ListProduct
                actionMode={actionMode}
                setActionMode={setMode}
                selectedData={selectedData}
                setSelectedData={setSelectedData}
                readOnly={readOnly}
            />
        </React.Fragment>
    );
});

export default IndexProduct;
