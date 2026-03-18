import React, { useEffect, useState } from 'react';
import { Modal, Input, Divider, Typography, Switch, Button, ConfigProvider, Row, Col } from 'antd';
import { NotifAlert, NotifOk, CancelConfirm } from '../../../../components/Global/ToastNotif';
import { createUser, updateUser } from '../../../../api/setting-user';
import { AppButtonCancel } from '../../../../components/Global/AppButton';
import { toCapitalize } from '../../../../components/Global/Formatter';
import { CloseOutlined, SaveOutlined } from '@ant-design/icons';
import { Height } from '../../../../components/Global/Height';
import { PlusOutlined, EditOutlined, EyeOutlined } from '@ant-design/icons';

const { Text } = Typography;

const DetailUser = (props) => {
    const [confirmLoading, setConfirmLoading] = useState(false);

    const defaultData = {
        user_id: null,
        user_fullname: '',
        user_name: '',
        user_email: null,
        user_password: '',
        is_active: true
    };

    const [formData, setFormData] = useState(defaultData);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            if (props.selectedData != null) {
                setFormData(props.selectedData);
            } else {
                setFormData(defaultData);
            }
        } else {
            navigate('/signin');
        }
    }, [props.showModal]);

    const handleCancel = () => {
        if(props.actionMode === 'add'){
            CancelConfirm({
                icon: 'question',
                title: 'Konfirmasi',
                message: 'Data anda belum disimpan, apakah anda yakin ingin keluar halaman ?',
                onConfirm: () => {
                    props.setSelectedData(null);
                    props.setActionMode('list');
                },
            });
        }
    };

    const showError = (message) => {
        NotifOk({ icon: 'warning', title: 'Peringatan', message });
        setConfirmLoading(false);
    };

    const validate = (condition, message) => condition || (showError(message), false);

    const handleSave = async () => {
        // setConfirmLoading(true);

        if (
            !validate(formData.user_fullname, 'Nama Lengkap tidak boleh kosong') ||
            !validate(formData.user_name, 'Nama User tidak boleh kosong') ||
            !validate(formData.user_password, 'password tidak boleh kosong')
        ) {
            return;
        }

        if (/[\s-]/.test(formData.user_name)) {
            // message.error('Username tidak boleh mengandung spasi atau tanda strip (-)!');
            NotifOk({
                icon: 'warning',
                title: 'Peringatan',
                message: 'Username tidak boleh mengandung spasi atau tanda strip (-)',
            });
            return;
        }

        if(formData.user_password.length < 8){
            NotifOk({
                icon: 'warning',
                title: 'Peringatan',
                message: 'Password minimal 8 karakter',
            });
            return;
        }

        

        const payload = {
            user_id: formData.user_id,
            user_fullname: toCapitalize(formData.user_fullname),
            user_name: formData.user_name,
            user_email: formData.user_email,
            user_password: formData.user_password,
            is_active: formData.is_active
        };

        try {
            let response;
            if(formData.user_id === null){
                response = await createUser(payload);
            }else{
                response = await updateUser(formData.user_id, payload);
            }
            
            if(response.statusCode === 200){
                NotifAlert({
                    icon: 'success',
                    title: 'Berhasil',
                    message: `Data "${response.data.user_fullname}" berhasil ${
                        formData.user_id ? 'diubah.' : 'ditambahkan.'
                    }`,
                });

                props.setActionMode('list');
            }else{
                NotifAlert({
                    icon: 'error',
                    title: 'Gagal',
                    message: response.message || 'Terjadi kesalahan saat menyimpan data.',
                });
            }
        } catch (error) {
            NotifAlert({
                icon: 'error',
                title: 'Error',
                message: 'Terjadi kesalahan pada server. Coba lagi nanti.',
            });
            setConfirmLoading(false);
        }
        setConfirmLoading(false);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value,
        });
    };

    const handleStatusToggle = (event) => {
        const isChecked = event;
        setFormData({
            ...formData,
            is_active: isChecked ? true : false,
        });
    };

    return (
        <Modal
            width='600px'
            title={
                <>
                    {props.actionMode === 'add' && <PlusOutlined />}
                    {props.actionMode === 'preview' && <EyeOutlined />}
                    {props.actionMode === 'edit' && <EditOutlined />}
                    {props.actionMode === 'add' ? ' Tambah' : 
                    props.actionMode === 'preview' ? ' Preview' : ' Edit'} User
                </>
            }
            open={props.showModal}
            onCancel={handleCancel}
            maskClosable={false}
            footer={[
                <React.Fragment key="modal-footer">
                    <AppButtonCancel
                        label="Batal"
                        icon={<CloseOutlined className='fontButton'/>}
                        onClick={()=>handleCancel()}
                    />
                    <ConfigProvider
                        theme={{
                            token: { colorBgContainer: '#d7d9f7' },
                            components: {
                                Button: {
                                    defaultBg: '#4b56fa',
                                    defaultColor: '#FFFFFF',
                                    defaultBorderColor: '#4b56fa',
                                    defaultHoverColor: '#FFFFFF',
                                    defaultHoverBorderColor: '#2732cf',
                                    defaultHoverBg: '#2732cf'
                                },
                            },
                        }}
                    >
                        {!props.readOnly && (
                            <Button loading={confirmLoading} onClick={handleSave} icon={<SaveOutlined className='fontButton' />}>
                                Simpan
                            </Button>
                        )}
                    </ConfigProvider>
                </React.Fragment>,
            ]}
        >
            <Divider/>
            {formData && (
                <div>
                    <div hidden>
                        <Text strong>User ID</Text>
                        <Input
                            name="user_id"
                            value={formData.user_id}
                            onChange={handleInputChange}
                            disabled
                        />
                    </div>
                    <div>
                        <Text strong>Status</Text>
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                marginTop: '8px',
                            }}
                        >
                            <div style={{ marginRight: '8px' }}>
                                <Switch
                                    disabled={props.readOnly}
                                    style={{
                                        backgroundColor: formData.is_active == true ? '#4b56fa' : '#bfbfbf',
                                    }}
                                    checked={formData.is_active}
                                    onChange={handleStatusToggle}
                                />
                            </div>
                            <div>
                                <Text>
                                    {formData.is_active == true ? 'Aktif' : 'Non Aktif'}
                                </Text>
                            </div>
                        </div>
                    </div>
                    <Height/>
                    <div>
                        <Text strong>Nama Lengkap</Text>
                        <Text style={{ color: 'red' }}> *</Text>
                        <Input
                            name="user_fullname"
                            value={formData.user_fullname}
                            onChange={handleInputChange}
                            readOnly={props.readOnly}
                            placeholder='Masukkan Nama Lengkap User'
                            style={{ textTransform: 'capitalize' }}
                        />
                    </div>
                    <Height/>
                    <Row justify={'space-between'} gutter={16}>
                        <Col xs={12} sm={12} md={12} lg={12} xl={12}>
                            <div>
                                <Text strong>Nama User</Text>
                                <Text style={{ color: 'red' }}> *</Text>
                                <Input
                                    name="user_name"
                                    value={formData.user_name}
                                    onChange={handleInputChange}
                                    readOnly={props.readOnly}
                                    placeholder='Masukkan Nama User'
                                />
                            </div>
                        </Col>
                        <Col xs={12} sm={12} md={12} lg={12} xl={12}>
                            <div>
                                <Text strong>Password</Text>
                                <Text style={{ color: 'red' }}> *</Text>
                                <Input.Password
                                    name="user_password"
                                    value={formData.user_password}
                                    onChange={handleInputChange}
                                    readOnly={props.readOnly}
                                    placeholder='Masukkan Password'
                                    visibilityToggle={{
                                        visible: false,
                                    }}
                                />
                            </div>
                        </Col>
                    </Row>
                    <Height/>
                    <div>
                        <Text strong>Email</Text>
                        <Input
                            name="user_email"
                            value={formData.user_email}
                            onChange={handleInputChange}
                            readOnly={props.readOnly}
                            placeholder='Masukkan Email'
                        />
                    </div>
                    <Height/>
                </div>
            )}
        </Modal>
    );
};

export default DetailUser;