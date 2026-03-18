import React, { useEffect, useState } from 'react';
import { Modal, Input, Divider, Typography, Row, Col, message, Select, DatePicker, Table } from 'antd';
import { NotifOk } from './ToastNotif';
import { getPurchaseRemaining } from '../../api/account-payable';
import { AppButtonActionTable, AppButtonCancel, AppButtonSubmit } from './AppButton';
// import { StatusTag } from './StatusTag';
import { Height } from './Height';
import TableListSingleSelection from './TableListPurchaseReturn';
import { CloseOutlined, CheckOutlined, EyeOutlined } from '@ant-design/icons';
import { formatIDR, toApiDateFormatter } from './Formatter';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import { getAllSupplier } from '../../api/master-supplier';

dayjs.extend(utc);
dayjs.extend(timezone);

const { Text } = Typography;
const { Option } = Select;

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
        width: '12%',
    },
    {
        title: 'Tgl. Pembelian',
        dataIndex: 'purchase_date',
        key: 'purchase_date',
        width: '11%',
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
        width: '22%',
    },
    {
        title: <div style={{ textAlign: 'left', width: '100%' }}>Sudah Dibayar</div>,
        dataIndex: 'ap_payment',
        key: 'ap_payment',
        width: '12%',
        align: 'right',
        render: (value) => (value ? formatIDR(value) : 0),
    },
    {
        title: <div style={{ textAlign: 'left', width: '100%' }}>Belum Dibayar</div>,
        dataIndex: 'remaining_paid',
        key: 'remaining_paid',
        width: '12%',
        align: 'right',
        render: (value) => (value ? formatIDR(value) : 0),
    },
    {
        title: <div style={{ textAlign: 'left', width: '100%' }}>Total Amount</div>,
        dataIndex: 'purchase_total',
        key: 'purchase_total',
        width: '12%',
        align: 'right',
        render: (value) => (value ? formatIDR(value) : 0),
    },
    {
        title: 'Detail Transaksi',
        key: 'aksi',
        align: 'center',
        width: '10%',
        render: (_, record) => (
            <AppButtonActionTable
                onClickPreview={() => window.open(`/purchase/purchase/${record.purchase_id}`, '_blank', 'noopener,noreferrer')}
                iconPreview={<EyeOutlined style={{ fontSize: '17px' }} />}
            />
        ),
    },
];

const GetPurchaseRemaining = (props) => {
    const [messageNotif, contextHolderMessage] = message.useMessage();
    const [trigerFilter, setTrigerFilter] = useState(false);

    const defaultFilter = {
        criteria: '',
        from: '',
        to: '',
        supplier: '',
    };

    const [formFilter, setFormFilter] = useState(defaultFilter);

    const defaultDate = {
        start: '',
        end: ''
    };
    const [formDate, setFormDate] = useState(defaultDate);

    const defaultSupplier = {supplier_id: null};
    const [selectedSupplier, setSelectedSupplier] = useState(defaultSupplier);

    const [listSupplier, setListSupplier] = useState([]);
    const [selectedItemPurchase, setSelectedItemPurchase] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            if (props.showModalPurchase) {
                // resetForm();
                getSupplier();
                setFormFilter({
                    ...defaultFilter,
                    supplier: props.supplierId || '',
                });
                setFormDate(defaultDate);
                doFilter();
                setSelectedSupplier({
                    ...selectedSupplier,
                    supplier_id: props.supplierId || null,
                });
            }
        } else {
            navigate('/signin');
        }
    }, [props.showModalPurchase]);

    useEffect(() => {
        if(formFilter){
            doFilter();
        }
    }, [formFilter.to, formFilter.criteria]);

    const getSupplier = async () => {
        try {
            const param = new URLSearchParams({ limit: 9999 });
            const response = await getAllSupplier(param);
            setListSupplier(response.data.data);
        } catch (error) {
            console.log(error);
        }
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

    const handleDateChangeFilter = (field, value) => {
        setFormDate({
            ...formDate,
            [field]: value,
        });

        if(field==='start'){
            setFormFilter({
                ...formFilter,
                from: toApiDateFormatter(value),
            });
        }else if(field==='end'){
            setFormFilter({
                ...formFilter,
                to: toApiDateFormatter(value),
            });
        }
    };

    const handleSelectedChange = (field, value) => {
        setSelectedSupplier({
            ...selectedSupplier,
            [field]: value,
        });

        setFormFilter({
            ...formFilter,
            supplier: value ?? '',
        });
    };
    
    const handleSelectionChange = (selectedKeys, selectedRows) => {
        const selectedItem = Array.isArray(selectedRows) ? selectedRows[0] : selectedRows;
        setSelectedItemPurchase(selectedItem || null);
    };

    const handleSelected = () => {
        if (!selectedItemPurchase) {
            NotifOk({
                icon: 'warning',
                title: 'Peringatan',
                message: 'Data Kode Pembelian belum dipilih.',
            });
            return;
        }

        // Transform single item ke format yang diinginkan
        const newItem = {
            purchase_id: selectedItemPurchase.purchase_id,
            purchase_code: selectedItemPurchase.purchase_code,
            supplier_name: selectedItemPurchase.supplier_name,
            payment_date: dayjs().format('DD-MM-YYYY'),
            payment_method_name: '',
            remaining_paid: selectedItemPurchase.remaining_paid,
            amount: 0,
            description: ''
        };

        props.setSelectedPurchase(prevData => {
            const previousData = Array.isArray(prevData) ? prevData : [];
            
            // Cek apakah item sudah ada
            const isExist = previousData.some(item => item.purchase_id === newItem.purchase_id);
            
            if (!isExist) {
                messageNotif.success('Berhasil menambahkan Data.');
                props.setShowModalPurchase(false);
                resetForm();
                return [...previousData, newItem];
            } else {
                messageNotif.info('Kode yang dipilih sudah ada dalam daftar.');
                return previousData;
            }
        });
    };

    const resetForm = () => {
        setFormFilter(defaultFilter);
        setFormDate(defaultDate);
        setSelectedSupplier(defaultSupplier);
    }

    return (
        <Modal
            width="90rem"
            title={
                <>
                    <CheckOutlined /> Pilih Data Pembelian
                </>
            }
            open={props.showModalPurchase}
            onCancel={() => props.setShowModalPurchase(false)}
            style={{ top: '30px' }}
            maskClosable={false}
            footer={[
                <React.Fragment key="modal-footer">
                    <AppButtonCancel
                        label="Batal"
                        icon={<CloseOutlined className="fontButton" />}
                        onClick={() => props.setShowModalPurchase(false)}
                    />
                    <AppButtonSubmit
                        label="Pilih Kode Pembelian"
                        icon={<CheckOutlined className="fontButton" />}
                        onClick={() => handleSelected()}
                    />
                </React.Fragment>,
            ]}
        >
            <Divider style={{ marginTop: '5px', marginBottom: '5px' }}></Divider>
            {formFilter && (
                <div>
                    {contextHolderMessage}
                    <Row gutter={16}>
                        <Col xs={5} sm={5} md={5} lg={5} xl={5}>
                            <Text strong>Dari Tanggal :</Text>
                            <DatePicker
                                format="DD-MM-YYYY"
                                value={formDate.start ? dayjs(formDate.start, 'DD-MM-YYYY') : ''}
                                placeholder='Pilih Tanggal Awal'
                                onChange={(date, dateString) =>
                                    handleDateChangeFilter("start", dateString)
                                }
                                style={{ width: '100%' }}
                                styles={{
                                    input: {
                                        color: '#000000 !important',
                                    },
                                }}
                            />
                        </Col>
                        <Col xs={5} sm={5} md={5} lg={5} xl={5}>
                            <Text strong>Sampai Tanggal :</Text>
                            <DatePicker
                                format="DD-MM-YYYY"
                                value={formDate.end ? dayjs(formDate.end, 'DD-MM-YYYY') : ''}
                                placeholder='Pilih Tanggal Akhir'
                                onChange={(date, dateString) =>
                                    handleDateChangeFilter("end", dateString)
                                }
                                style={{ width: '100%' }}
                                styles={{
                                    input: {
                                        color: '#000000 !important',
                                    },
                                }}
                            />
                        </Col>
                        <Col xs={7} sm={7} md={7} lg={7} xl={7}>
                            <Text strong>Supplier :</Text>
                            <Select
                                allowClear={true}
                                style={{ display: 'flex' }}
                                showSearch
                                placeholder="Pilih Supplier"
                                optionFilterProp="children"
                                value={selectedSupplier.supplier_id}
                                filterOption={(input, option) => {
                                    const childrenText = option?.children
                                        ? typeof option.children === 'string'
                                            ? option.children
                                            : String(option.children)
                                        : '';
                                    return childrenText.toLowerCase().includes(input.toLowerCase());
                                }}
                                onChange={(value) => handleSelectedChange('supplier_id', value)}
                                disabled={true}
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
                                getData={getPurchaseRemaining}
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

export default GetPurchaseRemaining;