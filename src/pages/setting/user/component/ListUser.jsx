import React, { memo, useState, useEffect } from 'react';
import { NotifAlert, NotifOk, NotifConfirmDialog } from '../../../../components/Global/ToastNotif';
import { useNavigate } from 'react-router-dom';
import { getAllUser, deleteUser } from '../../../../api/setting-user';
import TableList from '../../../../components/Global/TableList';
import { AppButtonSubmit, AppButtonActionTable } from '../../../../components/Global/AppButton'
import { StatusTag } from '../../../../components/Global/StatusTag';
import { Space, Row, Col, Card, Form, Input } from 'antd';
import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    EyeOutlined,
    SearchOutlined,
    EllipsisOutlined
} from '@ant-design/icons';

const columns = (handleClickMenu) => [
    {
        title: 'User ID',
        dataIndex: 'user_id',
        key: 'user_id',
        width: 50,
        hidden: 'true',
    },
    {
        title: 'Nama Lengkap User',
        dataIndex: 'user_fullname',
        key: 'user_fullname',
        width: 150,
        fixed: 'left',
    },
    {
        title: 'Nama User',
        dataIndex: 'user_name',
        key: 'user_name',
        width: 80,
        fixed: 'left',
    },
    {
        title: 'Email',
        dataIndex: 'user_email',
        key: 'user_email',
        width: 100,
    },
    {
        title: 'Status',
        dataIndex: 'is_active',
        key: 'is_active',
        width: 70,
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
    {
        title: 'Aksi',
        key: 'action',
        align: 'center',
        width: 50,
        fixed: 'right',
        render: (_, record) => (
            <AppButtonActionTable
                onClickPreview={()=>handleClickMenu('preview', record)}
                iconPreview={<EyeOutlined style={{fontSize:'17px'}} /> }
                onClickEdit={()=>handleClickMenu('edit', record)}
                iconEdit={<EditOutlined style={{fontSize:'17px'}} />}
                onClickDelete={()=>handleClickMenu('delete', record)}
                iconDelete={<DeleteOutlined style={{fontSize:'17px'}} />}
            />
        ),
    },
];

const ListUser = memo(function ListUser(props) {
    const [trigerFilter, setTrigerFilter] = useState(false);

    const defaultFilter = { criteria: ''};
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
            message: 'Apakah anda yakin hapus data "' + param.user_fullname + '" ?',
            onConfirm: () => handleDelete(param.user_id),
            onCancel: () => props.setSelectedData(null),
        });
    };

    const handleDelete = async (user_id) => {
        const response = await deleteUser(user_id);

        if (response.statusCode == 200) {
            NotifAlert({
                icon: 'success',
                title: 'Berhasil',
                message: 'Data "' + response.data.user_fullname + '" berhasil dihapus.',
            });
            doFilter();
        } else {
            NotifOk({
                icon: 'error',
                title: 'Gagal',
                message: 'Gagal Menghapus Data "' + response.data.user_fullname + '"',
            });
        }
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
                                    <Form.Item label="Cari Data User">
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
                                                onPressEnter={()=>doFilter()}
                                                placeholder="Cari Data User"
                                                style={{ height: '40px', textTransform: 'uppercase' }}
                                            />
                                            <AppButtonSubmit
                                                label="Cari"
                                                icon={<SearchOutlined className='fontButton' />}
                                                onClick={()=>doFilter()}
                                            />
                                        </div>
                                    </Form.Item>
                                </Form>
                            </Col>
                            <Col>
                                <Space wrap size="small">
                                    <AppButtonSubmit
                                        label="Tambah User"
                                        icon={<PlusOutlined className='fontButton' />}
                                        onClick={()=>showAddModal()}
                                    />
                                </Space>
                            </Col>
                        </Row>
                    </Col>
                    <Col xs={24} sm={24} md={24} lg={24} xl={24} style={{ marginTop: '16px' }}>
                        <TableList
                            getData={getAllUser}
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

export default ListUser;