import React, { memo, useState, useEffect } from 'react';
import { Space, Row, Col, Card, Form, Input, Button, Typography } from 'antd';
import { NotifAlert, NotifOk, NotifConfirmDialog } from '../../../../components/Global/ToastNotif';
import { useNavigate } from 'react-router-dom';
import TableList from '../../../../components/Global/TableList';
import { AppButtonSubmit, AppButtonActionTable } from '../../../../components/Global/AppButton';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    EyeOutlined,
    SearchOutlined,
} from '@ant-design/icons';
import { getAllMutasiStockIN } from '../../../../api/stock-mutation';

dayjs.extend(utc);
dayjs.extend(timezone);

const { Text } = Typography;

const columns = (handleClickMenu) => [
    {
        title: 'ID Stock IN',
        dataIndex: 'StockInId',
        key: 'StockInId',
        width: '5%',
        hidden: 'true',
    },
    {
        title: 'Status Stock IN',
        dataIndex: 'StatusName',
        key: 'StatusName',
        width: '13%',
    },
    {
        title: 'Keterangan Stock IN',
        dataIndex: 'Note',
        key: 'Note',
        width: '13%',
    },
    {
        title: 'Di Update Oleh',
        dataIndex: 'updated_by_name',
        key: 'updated_by_name',
        width: '13%',
        render: (_, record) => {
            const updateByName = record.updated_by_name;
            const updatedAt = dayjs(record.updated_at).tz('Asia/Jakarta').format('DD-MM-YYYY HH:mm:ss');
            // return `${updateByName}<br/>${updatedAt}`;
            return (
                <>
                    {updateByName}
                    <br/>
                    {updatedAt}
                </>
            );
        },
    },
    {
        title: 'Aksi',
        key: 'aksi',
        align: 'center',
        width: '10%',
        render: (_, record) => (
            <AppButtonActionTable
                onClickPreview={() => handleClickMenu('preview', record)}
                iconPreview={<EyeOutlined style={{ fontSize: '17px' }} />}
                onClickEdit={() => handleClickMenu('edit', record)}
                iconEdit={<EditOutlined style={{ fontSize: '17px' }} />}
                onClickDelete={() => handleClickMenu('delete', record)}
                iconDelete={<DeleteOutlined style={{ fontSize: '17px' }} />}
            />
        ),
    },
];

const ListMutasiStock = memo(function ListMutasiStock(props) {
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
            message:
                'Apakah anda yakin hapus data Kode Stok Opname "' +
                param.opname_code +
                '" Periode "' +
                param.opname_period_name +
                '" ?',
            onConfirm: () => handleDelete(param.stock_opname_id),
            onCancel: () => props.setSelectedData(null),
        });
    };

    const handleDelete = async (stock_opname_id) => {
        const response = await deleteMutasiStock(stock_opname_id);

        if (response.statusCode == 200) {
            NotifAlert({
                icon: 'success',
                title: 'Berhasil',
                message: 'Data "' + response.data.opname_code + '" berhasil dihapus.',
            });
            doFilter();
        } else {
            NotifOk({
                icon: 'error',
                title: 'Gagal',
                message: 'Gagal Menghapus Data "' + response.data[0].opname_code + '"',
            });
        }
    };

    const handleClickMenu = (key, record) => {
        props.setSelectedData(record);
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
                            <Col xs={12} sm={12} md={12} lg={12} xl={12}>
                                <Row gutter={16}>
                                    <Col xs={12} sm={12} md={12} lg={12} xl={12}>
                                        <Text strong>Cari Stock IN :</Text>
                                        <Row gutter={3}>
                                            <Col xs={20} sm={20} md={20} lg={20} xl={20}>
                                                <Input
                                                    name="criteria"
                                                    value={formDataFilter.criteria}
                                                    onChange={handleInputChangeFilter}
                                                    onPressEnter={() => doFilter()}
                                                    placeholder="Cari Stock IN"
                                                    style={{
                                                        textTransform: 'uppercase',
                                                    }}
                                                />
                                            </Col>
                                            <Col xs={4} sm={4} md={4} lg={4} xl={4}>
                                                <AppButtonSubmit
                                                    label="Cari"
                                                    icon={<SearchOutlined className="fontButton" />}
                                                    onClick={() => doFilter()}
                                                />
                                            </Col>
                                        </Row>
                                    </Col>
                                </Row>
                            </Col>
                            <Col>
                                <Space wrap size="small">
                                    <AppButtonSubmit
                                        label="Tambah Stock IN"
                                        icon={<PlusOutlined className="fontButton" />}
                                        onClick={() => showAddModal()}
                                    />
                                </Space>
                            </Col>
                        </Row>
                    </Col>
                    <Col xs={24} sm={24} md={24} lg={24} xl={24} style={{ marginTop: '16px' }}>
                        <TableList
                            getData={getAllMutasiStockIN}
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

export default ListMutasiStock;