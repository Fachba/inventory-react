import React, { memo, useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ListMutasiStock from './component/ListMutasiStock';
import DetailMutasiStock from './component/DetailMutasiStock';
import { useMenuFullScreen, useBreadcrumb } from '../../../layout/AppContext';
import { Typography } from 'antd';

const { Text } = Typography;

const IndexMutasiStock = memo(function IndexMutasiStock() {
    const navigate = useNavigate();
    const { setBreadcrumbItems } = useBreadcrumb();
    const { setMenuFullScreen } = useMenuFullScreen();

    const [actionMode, setActionMode] = useState('list');
    const [selectedData, setSelectedData] = useState(null);
    const [selectedProduct, setSelectedProduct] = useState([]);
    const [readOnly, setReadOnly] = useState(false);
    const [showModal, setShowmodal] = useState(false);
    const [showAddProductModal, setShowAddProductModal] = useState(false);
    const [showProductModal, setShowProductModal] = useState(false);
    const [modeProduct, setModeProduct] = useState('');
    const [modeAddProduct, setModeAddProduct] = useState('');

    const setMode = (param) => {
        setShowmodal(true);
        switch (param) {
            case 'add':
                setReadOnly(false);
                setModeProduct('inventory');
                break;

            case 'edit':
                setReadOnly(false);
                setModeProduct('inventory');
                break;

            case 'preview':
                setReadOnly(true);
                setModeProduct('');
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
            mutation_stock_id: param ?? null,
        }));
        setMode('edit');
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            setMenuFullScreen('stockopname');
            setBreadcrumbItems([
                {title: <Text strong style={{ fontSize: '14px' }}>• Inventory</Text>},
                {title: <Text strong style={{ fontSize: '14px' }}>Mutasi Stok</Text>},
            ]);

            if (id && id != 0) showPassDetail(id);
        } else {
            navigate('/signin');
        }
    }, []);

    return (
        <React.Fragment>
            <ListMutasiStock
                actionMode={actionMode}
                setActionMode={setMode}
                selectedData={selectedData}
                setSelectedData={setSelectedData}
                readOnly={readOnly}
            />
            <DetailMutasiStock
                setActionMode={setMode}
                setProductModal={setShowProductModal}
                selectedData={selectedData}
                setSelectedData={setSelectedData}
                selectedProduct={selectedProduct}
                setSelectedProduct={setSelectedProduct}
                readOnly={readOnly}
                setReadOnly={setReadOnly}
                showModal={showModal}
                actionMode={actionMode}
                modeProduct={modeProduct}
            />
        </React.Fragment>
    );
});

export default IndexMutasiStock;
