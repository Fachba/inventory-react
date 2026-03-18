import React, { useEffect, useState } from 'react';
import { Modal, Input, Divider, Typography, Row, Col, Table, message} from 'antd';
import { NotifOk } from './ToastNotif';
import { getPurchaseById } from '../../api/purchase-purchasing';
import { getOrderHistoryById } from '../../api/order-item';
import { AppButtonCancel, AppButtonSubmit } from './AppButton';
import { StatusTag } from './StatusTag';
import { Height } from './Height';
import { CloseOutlined, CheckOutlined } from '@ant-design/icons';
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
        title: 'Nama Barang',
        dataIndex: 'product_name',
        key: 'product_name',
        width: 80,
    },
    {
        title: <div style={{ textAlign: 'left', width: '100%' }}>Jumlah</div>,
        dataIndex: 'product_quantity',
        key: 'product_quantity',
        width: 30,
        align: 'right',
        render: (value) => value ? parseFloat(value) : '-' 
    },
    {
        title: <div style={{ textAlign: 'left', width: '100%' }}>Sisa</div>,
        dataIndex: 'product_quantity_final',
        key: 'product_quantity_final',
        width: 30,
        align: 'right',
        render: (value) => value ? parseFloat(value) : '-' 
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
        title: <div style={{ textAlign: 'left', width: '100%' }}>Discount</div>,
        dataIndex: 'product_discount',
        key: 'product_discount',
        width: 40,
        align: 'right',
        render: (value) => value ? formatIDR(value) : '-' 
    },
    {
        title: <div style={{ textAlign: 'left', width: '100%' }}>Total</div>,
        dataIndex: 'product_total',
        key: 'product_total',
        width: 40,
        align: 'right',
        render: (value) => value ? formatIDR(value) : '-' 
    },
];

const GetProductReturn = (props) => {
    const [messageNotif, contextHolderMessage] = message.useMessage();
    const [trigerFilter, setTrigerFilter] = useState(false);

    const [data, setData] = useState([]);
    const [gridLoading, setGridLoading] = useState(false);

    const defaultFilter = {
        from: '',
        to: '',
        criteria: ''
    };

    const [formFilter, setFormFilter] = useState(defaultFilter);
    const [selectedProductsReturn, setSelectedProductsReturn] = useState([]);

    const [selectedRowKeys, setSelectedRowKeys] = useState([]);
    const [selectedRows, setSelectedRows] = useState([]);

    useEffect(() => {
        if(props.purchaseId!==null){
            filter();
        }
    }, [trigerFilter]);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            if (props.showProductReturnModal) {
                // setFormFilter(defaultFilter);
                doFilter();
            }
        } else {
            navigate('/signin');
        }
    }, [props.showProductReturnModal]);

    useEffect(() => {
        setSelectedRowKeys([]);
        setSelectedRows([]);
        if (handleSelectionChange) {
            handleSelectionChange([], []);
        }
    }, [data]);

    const doFilter = () => {
        setTrigerFilter((prev) => !prev);
    };

    const filter = async()=>{
        setGridLoading(true);
        let response;
        if(props.modeProduct==='order-return'){
            response = await getOrderHistoryById(props.orderId);
        }

        if(props.modeProduct==='purchase-return'){
            response = await getPurchaseById(props.purchaseId);
        }
        
        if(response) {
            setTimeout(() => {
                setGridLoading(false);
            }, 1000);
            setData(response.data.detail);
        }else{
            setData([]);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormFilter({
            ...formFilter,
            [name]: value,
        });
    };

    const handleSelectionChange = (selectedKeys, selectedRows) => {
        setSelectedProductsReturn(selectedRows);
    };

    const handleSelected = () => {
        if (selectedProductsReturn.length === 0) {
            NotifOk({
                icon: 'warning',
                title: 'Peringatan',
                message: 'Data Barang belum dipilih.',
            });
            return;
        }

        // if(props.modeProduct!=='purchase-return'){
        //     // Filter produk berdasarkan stok
        //     const availableProducts = [];
        //     const outOfStockProducts = [];

        //     selectedProductsReturn.forEach(item => {
        //         const stock = typeof item.product_stock === 'number' ? item.product_stock : Number(item.product_stock) || 0;
        //         if (stock > 0) {
        //             availableProducts.push(item);
        //         } else {
        //             outOfStockProducts.push(item);
        //         }
        //     });
        //     // Tampilkan notifikasi untuk produk yang stok habis
        //     if (outOfStockProducts.length > 0) {
        //         const productNames = outOfStockProducts.map(item => item.product_name).join(', ');
        //         NotifOk({
        //             icon: 'warning',
        //             title: 'Peringatan',
        //             message: `Stok Barang ${productNames} habis.`,
        //         });
        //         return false;
        //     }
        //     // Jika tidak ada produk yang bisa ditambahkan
        //     if (availableProducts.length === 0) {
        //         NotifOk({
        //             icon: 'info',
        //             title: 'Tidak ada produk yang ditambahkan',
        //             message: 'Semua produk yang dipilih stoknya habis.',
        //         });
        //         return false;
        //     }
        // }

        let actuallyAddedCount = 0;

        props.setSelectedProductReturn(prevData => {
            const previousData = prevData || [];
            
            const filteredSelectedProducts = selectedProductsReturn.map(item => ({
                product_id: item.product_id,
                product_name: item.product_name,
                product_stock: typeof item.product_stock === 'number' ? item.product_stock : Number(item.product_stock) || 0,
                product_price: typeof item.product_price === 'number' ? item.product_price : Number(item.product_price) || 0,
                // selling_price: typeof item.product_price === 'number' ? item.product_price : Number(item.product_price) || 0,
                total_item: typeof item.product_quantity_final === 'number' ? item.product_quantity_final : Number(item.product_quantity_final) || 1,
                product_quantity: typeof item.product_quantity_final === 'number' ? item.product_quantity_final : Number(item.product_quantity_final) || 1,
                product_discount: typeof item.product_discount === 'number' ? item.product_discount : Number(item.product_discount) || 0,
                // product_total :typeof item.product_total === 'number' ? item.product_total : Number(item.product_total) || 0,
                // Hitung product_total otomatis
                product_total: (typeof item.product_price === 'number' ? item.product_price : Number(item.product_price) || 0) * 
                            (typeof item.product_quantity === 'number' ? item.product_quantity : Number(item.product_quantity) || 1)
            }));
            
            // Cari item yang sudah ada dan tambahkan quantity-nya
            const updatedData = previousData.map(existingItem => {
                // const matchingNewItem = filteredSelectedProducts.find(newItem => 
                //     newItem.product_id === existingItem.product_id
                // );
                
                // if (matchingNewItem) {
                //     // Jika barang sudah ada, tambahkan quantity dan hitung ulang total
                //     const newQuantity = existingItem.product_quantity + 1;
                //     return {
                //         ...existingItem,
                //         product_quantity: newQuantity,
                //         product_total: newQuantity * existingItem.product_total,
                //         product_total_table: newQuantity * existingItem.selling_price
                //     };
                // }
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

        // props.setProductReturnModal(false);

        if (actuallyAddedCount > 0) {
            messageNotif.success(`Berhasil menambahkan ${actuallyAddedCount} barang.`);
            props.setProductReturnModal(false);
        }
        else {
            messageNotif.info('Barang yang dipilih sudah ada dalam daftar.');
        }
    };

    const handleRowClick = (record, e) => {
        if (e.target.tagName === 'INPUT' && e.target.type === 'checkbox') {
            return;
        }
        
        const key = record.product_id;
        const selectedIndex = selectedRowKeys.indexOf(key);
        let newSelectedRowKeys = [];
        
        if (selectedIndex === -1) {
            newSelectedRowKeys = [...selectedRowKeys, key];
        } else {
            newSelectedRowKeys = selectedRowKeys.filter(item => item !== key);
        }
        
        setSelectedRowKeys(newSelectedRowKeys);
        const newSelectedRows = data.filter(item => newSelectedRowKeys.includes(item.product_id));
        setSelectedRows(newSelectedRows);
        
        if (handleSelectionChange) {
            handleSelectionChange(newSelectedRowKeys, newSelectedRows);
        }
    };

    const rowProps = (record) => {
        return {
            onClick: (e) => {
                handleRowClick(record, e);
            },
            style: {
                cursor: 'pointer',
            },
        };
    };

    const rowSelectionConfig = {
        type: 'checkbox',
        selectedRowKeys,
        onChange: (selectedKeys, selectedRows) => {
            setSelectedRowKeys(selectedKeys);
            setSelectedRows(selectedRows);
            if (handleSelectionChange) {
                handleSelectionChange(selectedKeys, selectedRows);
            }
        },
        columnWidth: 15,
        getCheckboxProps: () => ({ 
            onClick: e => e.stopPropagation() 
        }),
    };

    return (
        <Modal
            width='70rem'
            title={<><CheckOutlined /> Pilih Barang Retur</>}
            open={props.showProductReturnModal}
            onCancel={()=>props.setProductReturnModal(false)}
            style={{top: '30px'}}
            maskClosable={false}
            footer={[
                <React.Fragment key="modal-footer">
                    <AppButtonCancel
                        label="Batal"
                        icon={<CloseOutlined className='fontButton'/>}
                        onClick={()=>props.setProductReturnModal(false)}
                    />
                    <AppButtonSubmit
                        label={`Pilih ${selectedProductsReturn.length === 0 ? '' : selectedProductsReturn.length} Data`}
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
                    <Row gutter={16}>
                        <Col>
                            <Table
                                rowSelection={rowSelectionConfig}
                                columns={columns()}
                                dataSource={data.map((item, index) => ({ ...item, key: item.product_id }))}
                                onRow={rowProps}
                                pagination={false}
                                loading={gridLoading}
                                bordered
                                scroll={{
                                    x: '100%',
                                    y: 820,
                                }}
                                className="custom-row-height"
                            />
                        </Col>
                    </Row>
                    <Height/>
                </div>
            )}
        </Modal>
    );
};

export default GetProductReturn;