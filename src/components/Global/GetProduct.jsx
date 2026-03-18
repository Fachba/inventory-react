import React, { useEffect, useState, useRef } from 'react';
import { Modal, Input, Divider, Typography, Row, Col, message} from 'antd';
import { NotifOk } from './ToastNotif';
import { getAllProduct } from '../../api/master-product';
import { AppButtonCancel, AppButtonSubmit } from './AppButton';
import { StatusTag } from './StatusTag';
import { Height } from './Height';
// import TableListSelection from './TableListSelection';
// import TableList from './TableList';
// import TableListOrderReturn from './TableListOrderReturn';
import TableListSingleSelection from './TableListSingleSelection';

import { ArrowLeftOutlined, CheckOutlined, PlusOutlined } from '@ant-design/icons';
import { formatIDR } from './Formatter';

const { Text } = Typography;

const columns = () => [
    {
        title: 'Product ID',
        dataIndex: 'product_id',
        key: 'product_id',
        width: '5%',
        hidden: 'true',
    },
    {
        title: 'Kode Barang',
        dataIndex: 'product_code',
        key: 'product_code',
        width: 40,
    },
    {
        title: 'Nama Barang',
        dataIndex: 'product_name',
        key: 'product_name',
        width: 80,
    },
    {
        title: <div style={{ textAlign: 'left', width: '100%' }}>Stok</div>,
        dataIndex: 'product_stock',
        key: 'product_stock',
        width: 30,
        align: 'right',
        render: (value) => (value ? Number(value) : 0),
    },
    {
        title: <div style={{ textAlign: 'left', width: '100%' }}>Harga</div>,
        dataIndex: 'product_price',
        key: 'product_price',
        width: 40,
        align: 'right',
        render: (value) => value ? formatIDR(value) : '-' 
    },
    {
        title: 'Status',
        dataIndex: 'is_active',
        key: 'is_active',
        width: 30,
        align: 'center',
        render: (_, { is_active }) => (
            <>
                {is_active === true ? (
                    <StatusTag
                        key="1"
                        color={'green'}
                        statusName="Aktif"
                    />
                ) : (
                    <StatusTag
                        key="2"
                        color={'red'}
                        statusName="Non-Aktif"
                    />
                )}
            </>
        ),
    },
];

const GetProduct = (props) => {
    const inputRef = useRef(null);
    const [messageNotif, contextHolderMessage] = message.useMessage();
    const [trigerFilter, setTrigerFilter] = useState(false);

    const defaultFilter = {
        criteria: '',
    };

    const [formFilter, setFormFilter] = useState(defaultFilter);

    const [selectedProducts, setSelectedProducts] = useState([]);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            if (props.showProductModal) {
                setFormFilter(defaultFilter);
                doFilter();
                inputRef.current.focus();
                setTimeout(() => {
                    inputRef.current.focus();
                }, 1000);
            }
        } else {
            navigate('/signin');
        }
    }, [props.showProductModal]);

    const doFilter = () => {
        setTrigerFilter((prev) => !prev);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormFilter({
            ...formFilter,
            [name]: value,
        });
    };

    const handleSelectionChange = (selectedKeys, selectedRows) => {
        setSelectedProducts(selectedRows);
    };

    const handleSelected = () => {
        if (selectedProducts.length === 0) {
            NotifOk({
                icon: 'warning',
                title: 'Peringatan',
                message: 'Data Barang belum dipilih.',
            });
            return;
        }

        if(props.modeProduct==='order'){
            // Filter produk berdasarkan stok
            const availableProducts = [];
            const outOfStockProducts = [];

            selectedProducts.forEach(item => {
                const stock = typeof item.product_stock === 'number' ? item.product_stock : Number(item.product_stock) || 0;
                if (stock > 0) {
                    availableProducts.push(item);
                } else {
                    outOfStockProducts.push(item);
                }
            });
            // Tampilkan notifikasi untuk produk yang stok habis
            if (outOfStockProducts.length > 0) {
                const productNames = outOfStockProducts.map(item => item.product_name).join(', ');
                NotifOk({
                    icon: 'warning',
                    title: 'Peringatan',
                    message: `Stok Barang ${productNames} habis.`,
                });
                return false;
            }
            // Jika tidak ada produk yang bisa ditambahkan
            if (availableProducts.length === 0) {
                NotifOk({
                    icon: 'info',
                    title: 'Tidak ada produk yang ditambahkan',
                    message: 'Semua produk yang dipilih stoknya habis.',
                });
                return false;
            }
        }

        let actuallyAddedCount = 0;

        props.setSelectedProduct(prevData => {
            const previousData = prevData || [];
            
            const filteredSelectedProducts = selectedProducts.map(item => ({
                product_id: item.product_id,
                product_name: item.product_name,
                product_stock: typeof item.product_stock === 'number' ? item.product_stock : Number(item.product_stock) || 0,
                product_price: typeof item.product_cost === 'number' ? item.product_cost : Number(item.product_cost) || 0,
                selling_price: typeof item.product_price === 'number' ? item.product_price : Number(item.product_price) || 0,
                net_price: typeof item.product_price === 'number' ? item.product_price : Number(item.product_price) || 0,
                product_quantity: typeof item.product_quantity === 'number' ? item.product_quantity : Number(item.product_quantity) || 1,
                product_discount: typeof item.product_discount === 'number' ? item.product_discount : Number(item.product_discount) || 0,
                product_total :typeof item.product_total === 'number' ? item.product_total : Number(item.product_total) || 0,
                // Hitung product_total otomatis
                product_total_table: (typeof item.product_price === 'number' ? item.product_price : Number(item.product_price) || 0) * 
                            (typeof item.product_quantity === 'number' ? item.product_quantity : Number(item.product_quantity) || 1),
                unit_name : item.unit_name
            }));
            
            // Cari item yang sudah ada dan tambahkan quantity-nya
            const updatedData = previousData.map(existingItem => {
                const matchingNewItem = filteredSelectedProducts.find(newItem => 
                    newItem.product_id === existingItem.product_id
                );
                
                if (matchingNewItem) {
                    // Jika barang sudah ada, tambahkan quantity dan hitung ulang total
                    const newQuantity = existingItem.product_quantity + 1;
                    return {
                        ...existingItem,
                        product_quantity: newQuantity,
                        product_total: newQuantity * existingItem.product_total,
                        product_total_table: newQuantity * existingItem.selling_price
                    };
                }
                return existingItem;
            });
            
            // Filter item baru yang belum ada di previousData
            const newItems = filteredSelectedProducts.filter(newItem => 
                !previousData.some(existingItem => existingItem.product_id === newItem.product_id)
            );
            
            actuallyAddedCount = newItems.length;
            
            // Gabungkan data yang diupdate dengan item baru
            return [...updatedData, ...newItems];
        });

        props.setProductModal(false);

        if (actuallyAddedCount > 0) {
            messageNotif.success(`Berhasil menambahkan ${actuallyAddedCount} barang.`);
        } else {
            messageNotif.info('Barang yang dipilih sudah ada dalam daftar, quantity ditambahkan.');
        }
    };

    const handleShowAddProductModal = ()=>{
        props.setModeAddProduct('purchase');
        props.setShowAddProductModal(true);
    };

    return (
        <Modal
            width='100rem'
            height='55rem'
            title={<><CheckOutlined /> Pilih Barang</>}
            open={props.showProductModal}
            onCancel={()=>props.setProductModal(false)}
            style={{top: '20px'}}
            maskClosable={false}
            footer={[
                <React.Fragment key="modal-footer">
                    <AppButtonCancel
                        label="Kembali"
                        icon={<ArrowLeftOutlined className='fontButton'/>}
                        onClick={()=>props.setProductModal(false)}
                    />
                    <AppButtonSubmit
                        label={`Pilih ${selectedProducts.length === 0 ? '' : selectedProducts.length} Data`}
                        icon={<CheckOutlined className='fontButton'/>}
                        onClick={()=>handleSelected()}
                    />
                </React.Fragment>
            ]}
        >
            <Divider/>
            {formFilter && (
                <div>
                    {contextHolderMessage}
                    <Row gutter={16} justify={'space-between'}>
                        <Col xs={7} sm={7} md={7} lg={7} xl={7}>
                            <Text strong>Cari Barang :</Text>
                            <Input
                                ref={inputRef}
                                name="criteria"
                                value={formFilter.criteria}
                                onChange={handleInputChange}
                                placeholder='Cari Data Barang'
                                style={{ textTransform: 'uppercase'}}
                                onPressEnter={()=>doFilter()}   
                                autoFocus
                            />
                        </Col>
                        <Col xs={4} sm={4} md={4} lg={4} xl={4} style={{textAlign:'end'}}>
                            {props.modeProduct !== 'order' && (
                                <>
                                    <Text strong style={{color:'#ffffff'}}>--</Text>
                                    <AppButtonSubmit
                                        label="Tambah Barang"
                                        icon={<PlusOutlined className='fontButton'/>}
                                        onClick={()=>handleShowAddProductModal()}
                                    />
                                </>
                            )}
                        </Col>
                    </Row>
                    <Height/>
                    <Row gutter={16}>
                        <Col style={{padding: '10px 17px 0px 17px'}}>
                            <TableListSingleSelection
                                getData={getAllProduct}
                                queryParams={formFilter}
                                columns={columns()}
                                triger={trigerFilter}
                                onSelectionChange={handleSelectionChange} // Pass callback function
                            />
                        </Col>
                    </Row>
                    <Height/>
                </div>
            )}
        </Modal>
    );
};

export default GetProduct;
