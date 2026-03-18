import React, { useEffect, useState } from 'react';
import { Modal, Input, Divider, Typography, Row, Col, message, Select } from 'antd';
import { NotifOk } from './ToastNotif';
import { getAllPurchase } from '../../api/purchase-purchasing';
import { AppButtonCancel, AppButtonSubmit } from './AppButton';
import { StatusTag } from './StatusTag';
import { Height } from './Height';
import TableListSingleSelection from './TableListPurchaseReturn';
import { CloseOutlined, CheckOutlined } from '@ant-design/icons';
import { formatIDR } from './Formatter';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import { getAllSupplier } from '../../api/master-supplier';

dayjs.extend(utc);
dayjs.extend(timezone);

const { Text } = Typography;

const columns = () => [
    {
        title: 'ID',
        dataIndex: 'purchase_id',
        key: 'purchase_id',
        width: '5%',
        hidden: 'true',
    },
    {
        title: 'Kode Pembelian',
        dataIndex: 'purchase_code',
        key: 'purchase_code',
        width: '10%',
    },
    {
        title: 'No. Nota',
        dataIndex: 'purchase_transaction_code',
        key: 'purchase_transaction_code',
        width: '12%',
    },
    {
        title: 'Tgl. Pembelian',
        dataIndex: 'purchase_date',
        key: 'purchase_date',
        width: '12%',
        render: (val) => {
            return dayjs(val).tz('Asia/Jakarta').format('DD-MM-YYYY');
        },
    },
    {
        title: 'Supplier',
        dataIndex: 'supplier_name',
        key: 'supplier_name',
        width: '18%',
    },
    {
        title: 'Keterangan',
        dataIndex: 'purchase_description',
        key: 'purchase_description',
        width: '25%',
    },
    {
        title: <div style={{ textAlign: 'left', width: '100%' }}>Total</div>,
        dataIndex: 'purchase_total',
        key: 'purchase_total',
        width: '10%',
        align: 'right',
        render: (value) => (value ? formatIDR(value) : 0),
    },
    {
        title: 'Metode Bayar',
        dataIndex: 'payment_method_name',
        key: 'payment_method_name',
        width: '10%',
    },
];

const GetTransactionCode = (props) => {
    const [messageNotif, contextHolderMessage] = message.useMessage();
    const [trigerFilter, setTrigerFilter] = useState(false);

    const defaultFilter = {
        criteria: '',
    };

    const [formFilter, setFormFilter] = useState(defaultFilter);

    const [selectedPurchaseCode, setSelectedPPurchaseCode] = useState({});

    const [listSupplier, setListSupplier] = useState([]);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            if (props.showPurchaseCodeModal) {
                getSupplier();
                setFormFilter(defaultFilter);
                doFilter();
            }
        } else {
            navigate('/signin');
        }
    }, [props.showPurchaseCodeModal]);

    const getSupplier = async () => {
        const response = await getAllSupplier('criteria=');
        setListSupplier(response.data.data);
    };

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
        setSelectedPPurchaseCode(selectedRows);
    };

    const handleSelectedChange = (value, fieldName) => {
        setFormFilter({
            ...formFilter,
            [fieldName]: value,
        });
    };

    const handleSelected = () => {
        if (selectedPurchaseCode.length === 0) {
            NotifOk({
                icon: 'warning',
                title: 'Peringatan',
                message: 'Data Kode Pembelian belum dipilih.',
            });
            return;
        }

        // console.log(selectedPurchaseCode);
        props.setDataSelectedPurchase(selectedPurchaseCode);
        props.setPurchaseId(selectedPurchaseCode.purchase_id);
        props.setShowPurchaseCodeModal(false);

        // if(props.modeProduct==='order'){
        //     // Filter produk berdasarkan stok
        //     const availableProducts = [];
        //     const outOfStockProducts = [];

        //     selectedProducts.forEach(item => {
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

        // let actuallyAddedCount = 0;

        // props.setSelectedProduct(prevData => {
        //     const previousData = prevData || [];

        //     const filteredSelectedProducts = selectedProducts.map(item => ({
        //         product_id: item.product_id,
        //         product_name: item.product_name,
        //         product_stock: typeof item.product_stock === 'number' ? item.product_stock : Number(item.product_stock) || 0,
        //         product_price: 0,
        //         selling_price: typeof item.product_price === 'number' ? item.product_price : Number(item.product_price) || 0,
        //         product_quantity: typeof item.product_quantity === 'number' ? item.product_quantity : Number(item.product_quantity) || 1,
        //         product_discount: typeof item.product_discount === 'number' ? item.product_discount : Number(item.product_discount) || 0,
        //         product_total :typeof item.product_total === 'number' ? item.product_total : Number(item.product_total) || 0,
        //         // Hitung product_total otomatis
        //         product_total_table: (typeof item.product_price === 'number' ? item.product_price : Number(item.product_price) || 0) *
        //                     (typeof item.product_quantity === 'number' ? item.product_quantity : Number(item.product_quantity) || 1)
        //     }));

        //     // Cari item yang sudah ada dan tambahkan quantity-nya
        //     const updatedData = previousData.map(existingItem => {
        //         const matchingNewItem = filteredSelectedProducts.find(newItem =>
        //             newItem.product_id === existingItem.product_id
        //         );

        //         if (matchingNewItem) {
        //             // Jika barang sudah ada, tambahkan quantity dan hitung ulang total
        //             const newQuantity = existingItem.product_quantity + 1;
        //             return {
        //                 ...existingItem,
        //                 product_quantity: newQuantity,
        //                 product_total: newQuantity * existingItem.product_total,
        //                 product_total_table: newQuantity * existingItem.selling_price
        //             };
        //         }
        //         return existingItem;
        //     });

        //     // Filter item baru yang belum ada di previousData
        //     const newItems = filteredSelectedProducts.filter(newItem =>
        //         !previousData.some(existingItem => existingItem.product_id === newItem.product_id)
        //     );

        //     actuallyAddedCount = newItems.length;

        //     // Gabungkan data yang diupdate dengan item baru
        //     return [...updatedData, ...newItems];
        // });

        // props.setProductModal(false);

        // if (actuallyAddedCount > 0) {
        //     messageNotif.success(`Berhasil menambahkan ${actuallyAddedCount} barang.`);
        // } else {
        //     messageNotif.info('Barang yang dipilih sudah ada dalam daftar, quantity ditambahkan.');
        // }
    };

    return (
        <Modal
            width="90rem"
            title={
                <>
                    <CheckOutlined /> Pilih Kode Pembelian
                </>
            }
            open={props.showPurchaseCodeModal}
            onCancel={() => props.setShowPurchaseCodeModal(false)}
            style={{ top: '30px' }}
            maskClosable={false}
            footer={[
                <React.Fragment key="modal-footer">
                    <AppButtonCancel
                        label="Batal"
                        icon={<CloseOutlined className="fontButton" />}
                        onClick={() => props.setShowPurchaseCodeModal(false)}
                    />
                    <AppButtonSubmit
                        label="Pilih Kode"
                        icon={<CheckOutlined className="fontButton" />}
                        onClick={() => handleSelected()}
                    />
                </React.Fragment>,
            ]}
        >
            <Divider />
            {formFilter && (
                <div>
                    {contextHolderMessage}
                    <Row gutter={16}>
                        <Col xs={7} sm={7} md={7} lg={7} xl={7}>
                            <Text strong>Supplier :</Text>
                            <Select
                                style={{ display: 'flex' }}
                                showSearch
                                placeholder="Pilih Supplier"
                                optionFilterProp="children"
                                value={formFilter.supplier_id}
                                filterOption={(input, option) => {
                                    const childrenText = option?.children
                                        ? typeof option.children === 'string'
                                            ? option.children
                                            : String(option.children)
                                        : '';
                                    return childrenText.toLowerCase().includes(input.toLowerCase());
                                }}
                                onChange={(value) => handleSelectedChange(value, 'supplier_id')}
                            >
                                {listSupplier.map((item) => (
                                    <Option
                                        style={{ color: '#000000' }}
                                        key={item.supplier_id}
                                        value={item.supplier_id}
                                    >
                                        {item.supplier_code} - {item.supplier_name}
                                    </Option>
                                ))}
                            </Select>
                        </Col>
                        <Col xs={7} sm={7} md={7} lg={7} xl={7}>
                            <Text strong>Kriteria :</Text>
                            <Input
                                // width='20px'
                                name="criteria"
                                value={formFilter.criteria}
                                onChange={handleInputChange}
                                placeholder="Cari Data Pembelian"
                                style={{ textTransform: 'uppercase' }}
                                onPressEnter={() => doFilter()}
                            />
                        </Col>
                    </Row>
                    <Height />
                    <Row gutter={16}>
                        <Col style={{ padding: '10px 17px 0px 17px' }}>
                            <TableListSingleSelection
                                getData={getAllPurchase}
                                queryParams={formFilter}
                                columns={columns()}
                                triger={trigerFilter}
                                onSelectionChange={handleSelectionChange} // Pass callback function
                            />
                        </Col>
                    </Row>
                    <Height />
                </div>
            )}
        </Modal>
    );
};

export default GetTransactionCode;
