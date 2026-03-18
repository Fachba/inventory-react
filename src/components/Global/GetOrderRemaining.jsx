import React, { useEffect, useState } from 'react';
import { Modal, Input, Divider, Typography, Row, Col, message, Select, DatePicker, Table } from 'antd';
import { NotifOk } from './ToastNotif';
import { getOrderRemaining } from '../../api/account-receivable';
import { AppButtonActionTable, AppButtonCancel, AppButtonSubmit } from './AppButton';
import { Height } from './Height';
import TableListSingleSelection from './TableListOrderReturn';
import { CloseOutlined, CheckOutlined, EyeOutlined } from '@ant-design/icons';
import { formatIDR, toApiDateFormatter } from './Formatter';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import { getAllCustomer } from '../../api/master-customer';

dayjs.extend(utc);
dayjs.extend(timezone);

const { Text } = Typography;
const { Option } = Select;

const columns = () => [
    {
        title: 'ID',
        dataIndex: 'order_id',
        key: 'order_id',
        width: '5%',
        hidden: 'true',
    },
    {
        title: 'Kode Pembelian',
        dataIndex: 'order_code',
        key: 'order_code',
        width: '12%',
    },
    {
        title: 'Tgl. Pembelian',
        dataIndex: 'order_date',
        key: 'order_date',
        width: '11%',
        render: (val) => {
            return dayjs(val).tz('Asia/Jakarta').format('DD-MM-YYYY');
        },
    },
    {
        title: 'Pelanggan',
        dataIndex: 'customer_name',
        key: 'customer_name',
        width: '18%',
    },
    {
        title: 'Keterangan',
        dataIndex: 'order_description',
        key: 'order_description',
        width: '22%',
    },
    {
        title: <div style={{ textAlign: 'left', width: '100%' }}>Sudah Dibayar</div>,
        dataIndex: 'ar_payment',
        key: 'ar_payment',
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
        dataIndex: 'order_total',
        key: 'order_total',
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
                onClickPreview={() => window.open(`/order/order-history/${record.order_id}`, '_blank', 'noopener,noreferrer')}
                iconPreview={<EyeOutlined style={{ fontSize: '17px' }} />}
            />
        ),
    },
];

const GetOrderRemaining = (props) => {
    const [messageNotif, contextHolderMessage] = message.useMessage();
    const [trigerFilter, setTrigerFilter] = useState(false);

    const defaultFilter = {
        criteria: '',
        from: '',
        to: '',
        customer: '',
    };

    const [formFilter, setFormFilter] = useState(defaultFilter);

    const defaultDate = {
        start: '',
        end: ''
    };
    const [formDate, setFormDate] = useState(defaultDate);

    const defaultCustomer = {customer_id: null};
    const [selectedCustomer, setSelectedCustomer] = useState(defaultCustomer);

    const [listCustomer, setListCustomer] = useState([]);
    const [selectedItemOrder, setSelectedItemOrder] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            if (props.showModalOrder) {
                // resetForm();
                getCustomer();
                setFormFilter({
                    ...defaultFilter,
                    customer: props.customerId || '',
                });
                setFormDate(defaultDate);
                doFilter();
                setSelectedCustomer({
                    ...selectedCustomer,
                    customer_id: props.customerId || null,
                });
            }
        } else {
            navigate('/signin');
        }
    }, [props.showModalOrder]);

    useEffect(() => {
        if(formFilter){
            doFilter();
        }
    }, [formFilter.to, formFilter.criteria]);

    const getCustomer = async () => {
        try {
            const param = new URLSearchParams({ limit: 9999 });
            const response = await getAllCustomer(param);
            setListCustomer(response.data.data);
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
        setSelectedCustomer({
            ...selectedCustomer,
            [field]: value,
        });

        setFormFilter({
            ...formFilter,
            customer: value ?? '',
        });
    };
    
    const handleSelectionChange = (selectedKeys, selectedRows) => {
        const selectedItem = Array.isArray(selectedRows) ? selectedRows[0] : selectedRows;
        setSelectedItemOrder(selectedItem || null);
    };

    const handleSelected = () => {
        if (!selectedItemOrder) {
            NotifOk({
                icon: 'warning',
                title: 'Peringatan',
                message: 'Data Kode Pembelian belum dipilih.',
            });
            return;
        }

        // Transform single item ke format yang diinginkan
        const newItem = {
            order_id: selectedItemOrder.order_id,
            order_code: selectedItemOrder.order_code,
            customer_name: selectedItemOrder.customer_name,
            payment_date: dayjs().format('DD-MM-YYYY'),
            payment_method_name: '',
            remaining_paid: selectedItemOrder.remaining_paid,
            amount: 0,
            description: ''
        };

        props.setSelectedOrder(prevData => {
            const previousData = Array.isArray(prevData) ? prevData : [];
            
            // Cek apakah item sudah ada
            const isExist = previousData.some(item => item.order_id === newItem.order_id);
            
            if (!isExist) {
                messageNotif.success('Berhasil menambahkan Data.');
                props.setShowModalOrder(false);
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
        setSelectedCustomer(defaultCustomer);
    }

    return (
        <Modal
            width="90rem"
            title={
                <>
                    <CheckOutlined /> Pilih Data Pembelian
                </>
            }
            open={props.showModalOrder}
            onCancel={() => props.setShowModalOrder(false)}
            style={{ top: '30px' }}
            maskClosable={false}
            footer={[
                <React.Fragment key="modal-footer">
                    <AppButtonCancel
                        label="Batal"
                        icon={<CloseOutlined className="fontButton" />}
                        onClick={() => props.setShowModalOrder(false)}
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
                            <Text strong>Pelanggan :</Text>
                            <Select
                                allowClear={true}
                                style={{ display: 'flex' }}
                                showSearch
                                placeholder="Pilih Pelanggan"
                                optionFilterProp="children"
                                value={selectedCustomer.customer_id}
                                filterOption={(input, option) => {
                                    const childrenText = option?.children
                                        ? typeof option.children === 'string'
                                            ? option.children
                                            : String(option.children)
                                        : '';
                                    return childrenText.toLowerCase().includes(input.toLowerCase());
                                }}
                                onChange={(value) => handleSelectedChange('customer_id', value)}
                                disabled={true}
                            >
                                {listCustomer.map((item) => (
                                    <Option
                                        style={{ color: '#000000' }}
                                        key={item.customer_id}
                                        value={item.customer_id}
                                    >
                                        {item.customer_code} - {item.customer_name}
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
                                placeholder="Cari Data Penjualan"
                                style={{ textTransform: 'uppercase' }}
                                onPressEnter={() => doFilter()}
                            />
                        </Col>
                    </Row>
                    <Height />
                    <Row gutter={16}>
                        <Col style={{ padding: '10px 17px 0px 17px' }}>
                            <TableListSingleSelection
                                getData={getOrderRemaining}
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

export default GetOrderRemaining;