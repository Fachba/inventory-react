import React, { memo, useState, useEffect } from 'react';
import { Space, Button, Row, Col, Card, Form, Input, Dropdown } from 'antd';
import { NotifAlert, NotifOk, NotifConfirmDialog } from '../../../../components/Global/ToastNotif';
import { useNavigate } from 'react-router-dom';
import { getAllProduct } from '../../../../api/master-product';
import TableList from '../../../../components/Global/TableList';
import { AppButtonSubmit, AppButtonActionTable } from '../../../../components/Global/AppButton';
import { formatIDR } from '../../../../components/Global/Formatter';
import { StatusTag } from '../../../../components/Global/StatusTag';
import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    EyeOutlined,
    SearchOutlined,
    FileExcelOutlined,
} from '@ant-design/icons';

const columns = (handleClickMenu) => [
    {
        title: 'ID',
        dataIndex: 'ProductID',
        key: 'ProductID',
        width: '5%',
        hidden: 'true',
    },
    {
        title: 'Kode Barang',
        dataIndex: 'ProductCode',
        key: 'ProductCode',
        width: '10%',
        fixed: 'left',
    },
    {
        title: 'Nama Barang',
        dataIndex: 'ProductName',
        key: 'ProductName',
        width: '25%',
        fixed: 'left',
    },
    {
        title: <div style={{ textAlign: 'left', width: '100%' }}>Stok Fisik</div>,
        dataIndex: 'PhysicalStock',
        key: 'PhysicalStock',
        align: 'right',
        width: '7%',
    },
    {
        title: <div style={{ textAlign: 'left', width: '100%' }}>Stok Tersedia</div>,
        dataIndex: 'AvailableStock',
        key: 'AvailableStock',
        align: 'right',
        width: '7%',
    }
];

const ListProduct = memo(function ListProduct(props) {
    const [trigerFilter, setTrigerFilter] = useState(false);

    const defaultFilter = { criteria: '' };
    const [formDataFilter, setFormDataFilter] = useState(defaultFilter);

    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            if (props.actionMode == 'list') {
                setFormDataFilter(defaultFilter);
                doFilter();
            }
        } else {
            navigate('/signin');
        }
    }, [props.actionMode]);

    const doFilter = () => {
        setTrigerFilter((prev) => !prev);
    };

    const handleInputChangeFilter = (e) => {
        const { name, value } = e.target;
        setFormDataFilter((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };

    const showPreviewModal = (param) => {
        props.setSelectedData(param);
        props.setActionMode('preview');
    };

    const showEditModal = (param = null) => {
        props.setSelectedData(param);
        props.setActionMode('edit');
    };

    const showAddModal = (param = null) => {
        props.setSelectedData(param);
        props.setActionMode('add');
    };

    const showDeleteDialog = (param) => {
        NotifConfirmDialog({
            icon: 'question',
            title: 'Konfirmasi',
            message: 'Apakah anda yakin hapus data "' + param.product_name + '" ?',
            onConfirm: () => '',
            onCancel: () => props.setSelectedData(null),
        });
    };

    const handleClickMenu = (key, record) => {
        switch (key) {
            case 'preview':
                showPreviewModal(record);
                break;

            case 'edit':
                showEditModal(record);
                break;

            case 'delete':
                showDeleteDialog(record);
                break;

            default:
                break;
        }
    };

    return (
        <React.Fragment>
            <Card>
                <Row>
                    <Col xs={24}>
                        <Row justify="space-between" align="middle" gutter={[8, 8]}>
                            <Col xs={7} sm={7} md={7} lg={7} xl={7}>
                                <Form layout="vertical">
                                    <Form.Item label="Cari Data Barang">
                                        <div
                                            style={{
                                                display: 'flex',
                                                gap: '8px',
                                                alignItems: 'center',
                                                maxWidth: '500px',
                                                width: '100%',
                                            }}
                                        >
                                            <Input
                                                name="criteria"
                                                value={formDataFilter.criteria}
                                                onChange={handleInputChangeFilter}
                                                onPressEnter={() => doFilter()}
                                                placeholder="Cari Data Barang"
                                                style={{
                                                    height: '40px',
                                                    textTransform: 'uppercase',
                                                }}
                                                // onClear={()=>doFilter()}
                                                // allowClear
                                                autoFocus
                                            />
                                            <AppButtonSubmit
                                                label="Cari"
                                                icon={<SearchOutlined className="fontButton" />}
                                                onClick={() => doFilter()}
                                            />
                                        </div>
                                    </Form.Item>
                                </Form>
                            </Col>
                        </Row>
                    </Col>
                    <Col xs={24} sm={24} md={24} lg={24} xl={24} style={{ marginTop: '16px' }}>
                        <TableList
                            getData={getAllProduct}
                            queryParams={formDataFilter}
                            columns={columns(handleClickMenu)}
                            triger={trigerFilter}
                        />
                    </Col>
                </Row>
            </Card>
        </React.Fragment>
    );
});

export default ListProduct;
