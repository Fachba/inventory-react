import React, { useEffect, useState } from 'react';
import { Modal, Input, Divider, Typography, Row, Col, message, Select } from 'antd';
import { NotifOk } from './ToastNotif';
import { getAllOrder } from '../../api/order-item';
import { AppButtonCancel, AppButtonSubmit } from './AppButton';
import { StatusTag } from './StatusTag';
import { Height } from './Height';
import TableListOrderReturn from './TableListOrderReturn';
import { CloseOutlined, CheckOutlined } from '@ant-design/icons';
import { formatIDR } from './Formatter';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

const { Text } = Typography;

const columns = () => [
    {
        title: 'ID',
        dataIndex: 'order_id',
        key: 'order_id',
        width: '5%',
        hidden: 'true',
    },
    {
        title: 'Kode Transaksi',
        dataIndex: 'order_code',
        key: 'order_code',
        width: '14%',
    },
    {
        title: 'Tgl. Transaksi',
        dataIndex: 'order_date',
        key: 'order_date',
        width: '16%',
        render: (val) => {
            return dayjs(val).tz('Asia/Jakarta').format('DD-MM-YYYY');
        },
    },
    {
        title: 'Keterangan',
        dataIndex: 'order_description',
        key: 'order_description',
        width: '40%',
    },
    {
        title: <div style={{ textAlign: 'left', width: '100%' }}>Subtotal</div>,
        dataIndex: 'order_subtotal',
        key: 'order_subtotal',
        width: '14%',
        align: 'right',
        render: (value) => (value ? formatIDR(value) : 0),
    },
    {
        title: <div style={{ textAlign: 'left', width: '100%' }}>Total</div>,
        dataIndex: 'order_total',
        key: 'order_total',
        width: '14%',
        align: 'right',
        render: (value) => (value ? formatIDR(value) : 0),
    },
];

const GetOrderCode = (props) => {
    const [messageNotif, contextHolderMessage] = message.useMessage();
    const [trigerFilter, setTrigerFilter] = useState(false);

    const defaultFilter = {
        criteria: '',
    };

    const [formFilter, setFormFilter] = useState(defaultFilter);

    const [selectedOrderCode, setSelectedOrderCode] = useState({});

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            if (props.showOrderCodeModal) {
                setFormFilter(defaultFilter);
                doFilter();
            }
        } else {
            navigate('/signin');
        }
    }, [props.showOrderCodeModal]);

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
        setSelectedOrderCode(selectedRows);
    };

    const handleSelectedChange = (value, fieldName) => {
        setFormFilter({
            ...formFilter,
            [fieldName]: value,
        });
    };

    const handleSelected = () => {
        if (selectedOrderCode.length === 0) {
            NotifOk({
                icon: 'warning',
                title: 'Peringatan',
                message: 'Data Kode Penjualan belum dipilih.',
            });
            return;
        }

        props.setDataSelectedOrder(selectedOrderCode);
        props.setOrderId(selectedOrderCode.order_id);
        props.setShowOrderCodeModal(false);
    };

    return (
        <Modal
            width="70rem"
            title={<><CheckOutlined /> Pilih Kode Penjualan</>}
            open={props.showOrderCodeModal}
            onCancel={() => props.setShowOrderCodeModal(false)}
            style={{ top: '30px' }}
            maskClosable={false}
            footer={[
                <React.Fragment key="modal-footer">
                    <AppButtonCancel
                        label="Batal"
                        icon={<CloseOutlined className="fontButton" />}
                        onClick={() => props.setShowOrderCodeModal(false)}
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
                            <TableListOrderReturn
                                getData={getAllOrder}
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

export default GetOrderCode;
