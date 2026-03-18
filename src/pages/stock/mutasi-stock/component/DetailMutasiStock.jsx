import React, { useEffect, useState, useContext } from 'react';
import { Modal, Input, Divider, Typography, Row, Col, Select, Table, Button, Form } from 'antd';
import {
    NotifAlert,
    NotifOk,
    QuestionConfirmSubmit,
    CancelConfirm,
    NotifConfirmDialog,
    QuestionConfirmThree,
} from '../../../../components/Global/ToastNotif';
import { getDetailStockInById, createStockIn } from '../../../../api/stock-mutation';
import { getAllProduct } from '../../../../api/master-product';
import {
    AppButtonCancel,
    AppButtonSubmit,
    AppButtonActionEditable,
} from '../../../../components/Global/AppButton';
import { Height } from '../../../../components/Global/Height';
import { InputNumber } from '../../../../components/Global/AppInput';
import { formatIDR } from '../../../../components/Global/Formatter';
import {
    CloseOutlined,
    SaveOutlined,
    PlusOutlined,
    EditOutlined,
    EyeOutlined,
    SearchOutlined,
    DeleteOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';

const { Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const mutationStockType = [
    {
        id: 'IN',
        name: 'Mutasi Masuk',
    },
    {
        id: 'OUT',
        name: 'Mutasi Keluar',
    },
    {
        id: 'TRANSFER',
        name: 'Mutasi Transfer',
    },
];

const EditableContext = React.createContext(null);

const EditableRow = ({ index, ...props }) => {
    const [form] = Form.useForm();
    return (
        <Form form={form} component={false}>
            <EditableContext.Provider value={form}>
                <tr {...props} />
            </EditableContext.Provider>
        </Form>
    );
};

const EditableCell = ({
    title,
    editable,
    children,
    dataIndex,
    record,
    saveEdit,
    inputType = 'text',
    ...restProps
}) => {
    const [editing, setEditing] = useState(false);
    const form = useContext(EditableContext);

    const toggleEdit = () => {
        setEditing(!editing);
        form.setFieldsValue({
            [dataIndex]: record[dataIndex],
        });
    };

    const save = async () => {
        try {
            const values = await form.validateFields();
            setEditing(false);

            // Simpan nilai yang diubah ke record
            const updatedRecord = {
                ...record,
                ...values,
            };

            saveEdit(updatedRecord);
        } catch (errInfo) {
            console.log('Save failed:', errInfo);
        }
    };

    let childNode = children;

    if (editable) {
        childNode = editing ? (
            <Form.Item
                style={{ margin: 0 }}
                name={dataIndex}
                rules={[
                    {
                        required: false,
                    },
                ]}
                initialValue={record[dataIndex]}
            >
                {inputType === 'number' ? (
                    <InputNumber
                        onPressEnter={save}
                        onBlur={save}
                        style={{ width: '100%' }}
                        min={0}
                        max={record.total_item}
                        autoFocus
                    />
                ) : inputType === 'idr' ? (
                    <InputIDR
                        onPressEnter={save}
                        onBlur={save}
                        style={{ width: '100%' }}
                        autoFocus
                    />
                ) : inputType === 'percent' ? (
                    <InputPercent
                        onPressEnter={save}
                        onBlur={save}
                        style={{ width: '100%' }}
                        autoFocus
                    />
                ) : (
                    <Input onPressEnter={save} onBlur={save} style={{ width: '100%' }} autoFocus />
                )}
            </Form.Item>
        ) : (
            <div
                className="editable-cell-value-wrap"
                style={{
                    paddingInlineEnd: 0,
                    cursor: 'pointer',
                    minHeight: '22px',
                }}
                onClick={toggleEdit}
            >
                {children}
            </div>
        );
    }

    return <td {...restProps}>{childNode}</td>;
};

const columnsProduct = (isPreview, handleClickMenu, saveEdit) => [
    {
        title: 'Product ID',
        dataIndex: 'product_id',
        key: 'product_id',
        width: '5%',
        hidden: true,
    },
    {
        title: 'Nama Barang',
        dataIndex: 'product_name',
        key: 'product_name',
        width: '40%',
        editable: false,
    },
    {
        title: <div style={{ textAlign: 'left', width: '100%' }}>Jumlah</div>,
        dataIndex: 'qty',
        key: 'qty',
        width: '10%',
        align: 'left',
        editable: !isPreview ? true : false,
        inputType: 'number',
        render: (value, record) => {
            const quantity = typeof value === 'number' ? value : Number(value);
            return isNaN(quantity) ? 0 : quantity;
        },
    },
    {
        title: 'Aksi',
        key: 'aksi',
        align: 'center',
        width: '7%',
        render: (_, record) =>
            !isPreview ? (
                <AppButtonActionEditable
                    onClickDelete={() => handleClickMenu('delete', record)}
                    label="Hapus"
                />
            ) : (
                ''
            ),
    },
];

const DetailMutasiStock = (props) => {
    const [confirmLoading, setConfirmLoading] = useState(false);

    const defaultData = {
        mutation_stock_id: null,
        mutation_stock_code: '',
        mutation_stock_description: '',
    };

    const [formData, setFormData] = useState(defaultData);

    const defaultSelected = {
        mutation_stock_type: null,
    };

    const [selectedValues, setSelectedValues] = useState(defaultSelected);

    const [tableMode, setTableMode] = useState('');

    const [selectedRowKeys, setSelectedRowKeys] = useState([]);
    const [selectedRows, setSelectedRows] = useState([]);
    const { selectedProduct, setSelectedProduct } = props;

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            // getPeriod();
            resetForm();
            if (props.selectedData != null) {
                getDetailStockMutation(props.selectedData.mutation_stock_id);
            } else {
                setFormData(defaultData);
                const month = dayjs().format('M');
                setSelectedValues(defaultSelected);
                setSelectedProduct([]);
            }
        } else {
            navigate('/signin');
        }
    }, [props.showModal]);

    const getDetailStockMutation = async (id) => {
        try {
            const response = await getDetailStockInById(id);
            const data = response.data;
            const details = response.data.detail;

            setFormData({
                mutation_stock_id: data.mutation_stock_id,
                mutation_stock_code: data.mutation_stock_code,
                mutation_stock_description: data.mutation_stock_description,
            });

            setSelectedValues({
                mutation_stock_type: data.mutation_stock_type,
            });

            setSelectedProduct((prevProducts) =>
                details.map((detail) => ({
                    product_id: Number(detail.product_id),
                    product_name: detail.product_name,
                    product_quantity: parseFloat(detail.product_quantity),
                    correction_description: detail.correction_description,
                }))
            );
        } catch (error) {
            console.log(error);
        }
    };

    const handleCancel = () => {
        if (props.actionMode === 'add') {
            CancelConfirm({
                icon: 'question',
                title: 'Konfirmasi',
                message: 'Data anda belum disimpan, apakah anda yakin ingin keluar halaman ?',
                onConfirm: () => {
                    props.setSelectedData(null);
                    props.setActionMode('list');
                },
            });
        } else {
            props.setSelectedData(null);
            props.setActionMode('list');
        }
    };

    const showError = (message) => {
        NotifOk({ icon: 'warning', title: 'Peringatan', message });
        setConfirmLoading(false);
    };

    const validate = (condition, message) => condition || (showError(message), false);

    const handleSave = async () => {
        if (!validate(selectedValues.mutation_stock_type, 'Tipe Mutasi tidak boleh kosong.')) {
            return;
        }

        if (props.selectedProduct.length < 1) {
            NotifAlert({
                icon: 'warning',
                title: 'Peringatan',
                message: 'Data Barang tidak boleh kosong.',
            });
            return false;
        } else if (tableMode === 'editing') {
            NotifAlert({
                icon: 'warning',
                title: 'Peringatan',
                message: 'Harap simpan data Barang yang diubah.',
            });
            return false;
        } else {
            QuestionConfirmSubmit({
                icon: 'question',
                title: 'Konfirmasi',
                message: `Apakah anda yakin ingin ${
                    formData.mutation_stock_id ? 'merubah' : 'membuat'
                } Mutasi Stok ?`,
                onConfirm: () => storeData(),
            });
        }
    };

    const storeData = async () => {
        setConfirmLoading(true);

        const details = selectedProduct.map((item) => ({
            product_id: Number(item.product_id),
            product_quantity: Number(item.product_quantity),
            correction_description: item.correction_description ?? '',
        }));

        const payload = {
            mutation_stock_type: selectedValues.mutation_stock_type,
            mutation_stock_description: formData.mutation_stock_description,
            details: details,
        };

        try {
            let response;
            if (formData.mutation_stock_id === null) {
                response = await createStockIn(payload);
            }

            if (response.statusCode === 200) {
                NotifOk({
                    icon: 'success',
                    title: 'Berhasil',
                    message: `Data Mutasi Stok berhasil ${
                        formData.mutation_stock_id ? 'diubah.' : 'ditambahkan.'
                    }`,
                });

                props.setActionMode('list');
            } else {
                NotifAlert({
                    icon: 'error',
                    title: 'Gagal',
                    message: response.message || 'Terjadi kesalahan saat menyimpan data.',
                });
                setConfirmLoading(false);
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

    const handleSelectedChange = (value, fieldName) => {
        setSelectedValues((prev) => ({
            ...prev,
            [fieldName]: value,
        }));
    };

    const handleEditingChange = (value, record, fieldName) => {
        setEditingData((prev) => ({
            ...prev,
            [fieldName]: value,
        }));
    };

    const saveEdit = (updatedRecord) => {
        if (updatedRecord) {
            setSelectedProduct((prevData) => {
                const updatedData = prevData.map((item) => {
                    // Gunakan product_id dari updatedRecord untuk mencocokkan
                    if (item.product_id === updatedRecord.product_id) {
                        return updatedRecord;
                    }
                    return item;
                });
                return updatedData;
            });

            setEditingKey('');
            setEditingData({});
            setTableMode('');
        }
    };

    const cancelEdit = () => {
        setEditingKey('');
        setEditingData({});
    };

    const showEditProduct = (data) => {
        if (tableMode === 'editing') {
            NotifOk({
                icon: 'warning',
                title: 'Peringatan',
                message: 'Harap simpan data Barang yang telah diubah.',
            });
            return false;
        }
        setEditingKey(data.product_id); // Gunakan product_id instead of index
        setEditingData({
            ...data,
            product_price:
                typeof data.product_price === 'number'
                    ? data.product_price
                    : Number(data.product_price) || 0,
            product_quantity:
                typeof data.product_quantity === 'number'
                    ? data.product_quantity
                    : Number(data.product_quantity) || 0,
            product_discount:
                typeof data.product_discount === 'number'
                    ? data.product_discount
                    : Number(data.product_discount) || 0,
        });
    };

    const showDeleteProduct = (data) => {
        props.setSelectedProduct((prevData) => {
            const newData = prevData.filter((item) => item.product_id !== data.product_id);
            return newData;
        });
    };

    const handleClickMenu = (key, record) => {
        switch (key) {
            case 'preview':
                showPreviewModal(record);
                break;

            case 'edit':
                setTableMode('editing');
                showEditProduct(record);
                break;

            case 'save_editing':
                saveEdit();
                break;

            case 'cancel_editing':
                setTableMode('');
                cancelEdit();
                break;

            case 'delete':
                showDeleteProduct(record);
                break;

            default:
                break;
        }
    };

    const showProductModal = () => {
        props.setProductModal(true);
        setSelectedRowKeys([]);
        setSelectedRows([]);
    };

    const resetForm = () => {
        setFormData(defaultData);
        setSelectedValues(defaultSelected);
        setSelectedProduct([]);
    };

    const showDeleteProductDialog = () => {
        if (selectedRowKeys.length === 0) {
            NotifOk({
                icon: 'warning',
                title: 'Peringatan',
                message: 'Data Barang belum dipilih.',
            });
            return;
        }

        NotifConfirmDialog({
            icon: 'question',
            title: 'Konfirmasi',
            message: `Apakah anda yakin hapus ${selectedRowKeys.length} Barang ?`,
            onConfirm: () => handleDeleteItemSelected(),
            onCancel: () => {},
        });
    };

    const handleDeleteItemSelected = () => {
        const updatedProducts = selectedProduct.filter(
            (item) => !selectedRowKeys.includes(item.product_id)
        );

        setSelectedProduct(updatedProducts);
        setSelectedRowKeys([]);
        setSelectedRows([]);
    };

    const handleRowClick = (record) => {
        const key = record.product_id;
        const selectedIndex = selectedRowKeys.indexOf(key);
        let newSelectedRowKeys = [];

        if (selectedIndex === -1) {
            newSelectedRowKeys = [...selectedRowKeys, key];
        } else {
            newSelectedRowKeys = selectedRowKeys.filter((item) => item !== key);
        }

        setSelectedRowKeys(newSelectedRowKeys);
        const newSelectedRows = selectedProduct.filter((item) =>
            newSelectedRowKeys.includes(item.product_id)
        );
        setSelectedRows(newSelectedRows);
    };

    const rowProps = (record) => {
        return {
            onClick: () => {
                handleRowClick(record);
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
        },
        columnWidth: '4%',
    };

    const components = {
        body: {
            row: EditableRow,
            cell: EditableCell,
        },
    };

    const columns = columnsProduct(props.readOnly, handleClickMenu, saveEdit)
        .map((col) => {
            if (!col.editable) {
                return col;
            }

            return {
                ...col,
                onCell: (record) => ({
                    record,
                    editable: col.editable,
                    dataIndex: col.dataIndex,
                    title: col.title,
                    inputType: col.inputType,
                    saveEdit: saveEdit,
                }),
            };
        })
        .filter((col) => !col.hidden);

    return (
        <Modal
            width="80rem"
            title={
                <>
                    {props.actionMode === 'add' && <PlusOutlined />}
                    {props.actionMode === 'preview' && <EyeOutlined />}
                    {props.actionMode === 'edit' && <EditOutlined />}
                    {props.actionMode === 'add'
                        ? ' Tambah'
                        : props.actionMode === 'preview'
                          ? ' Preview'
                          : ' Edit'}{' '}
                    Mutasi Stok
                </>
            }
            open={props.showModal}
            onCancel={handleCancel}
            style={{ top: '5rem' }}
            maskClosable={false}
            footer={[
                <React.Fragment key="modal-footer">
                    <React.Fragment key="modal-footer">
                        <AppButtonCancel
                            label="Batal"
                            icon={<CloseOutlined className="fontButton" />}
                            onClick={() => handleCancel()}
                        />
                        {!props.readOnly && (
                            <AppButtonSubmit
                                label="Simpan"
                                icon={<SaveOutlined className="fontButton" />}
                                onClick={() => handleSave()}
                                loading={confirmLoading}
                            />
                        )}
                    </React.Fragment>
                </React.Fragment>,
            ]}
        >
            <Divider style={{ marginBottom: '10px' }} />
            {formData && (
                <div>
                    <div hidden>
                        <Text strong>Mutation Stock ID</Text>
                        <Input
                            name="mutation_stock_id"
                            value={formData.mutation_stock_id}
                            onChange={handleInputChange}
                            disabled
                        />
                    </div>
                    <Row gutter={16}>
                        <Col xs={12} sm={12} md={12} lg={12} xl={12}>
                            <Text strong>Status :</Text>
                            <Input
                                name="mutation_stock_code"
                                value={formData.mutation_stock_code}
                                onChange={handleInputChange}
                                readOnly={props.readOnly}
                                style={{ textTransform: 'uppercase', color: '#000000' }}
                                disabled
                            />
                        </Col>
                    </Row>
                    <Height />
                    <Row gutter={16}>
                        <Col xs={12} sm={12} md={12} lg={12} xl={12}>
                            <Text strong>Keterangan :</Text>
                            <TextArea
                                name="mutation_stock_description"
                                value={formData.mutation_stock_description}
                                onChange={handleInputChange}
                                placeholder="Masukkan Keterangan"
                                readOnly={props.readOnly}
                                rows={3}
                            />
                        </Col>
                    </Row>
                    <Divider
                        orientation="left"
                        orientationMargin="0"
                        style={{ marginBottom: '10px' }}
                    >
                        Data Barang <Text style={{ color: 'red' }}> *</Text>
                    </Divider>
                    {!props.readOnly && (
                        <>
                            <Row gutter={16} justify={'space-between'}>
                                <Col xs={7} sm={7} md={7} lg={7} xl={7}>
                                    <Row gutter={4}>
                                        <Col>
                                            <AppButtonSubmit
                                                icon={<SearchOutlined className="fontButton" />}
                                                label="Cari Barang"
                                                onClick={() => showProductModal()}
                                            />
                                        </Col>
                                        <Col>
                                            <AppButtonCancel
                                                icon={<DeleteOutlined className="fontButton" />}
                                                label={`Hapus ${
                                                    selectedRowKeys.length === 0
                                                        ? ''
                                                        : selectedRowKeys.length
                                                } Barang`}
                                                onClick={() => showDeleteProductDialog()}
                                            />
                                        </Col>
                                    </Row>
                                </Col>
                            </Row>
                            <Height />
                        </>
                    )}

                    <Table
                        components={components}
                        columns={columns}
                        dataSource={props.selectedProduct?.map((item, index) => ({
                            ...item,
                            key: item.product_id, // Gunakan ID yang lebih unik
                        }))}
                        pagination={false}
                        bordered
                        scroll={{
                            x: '100%',
                            y: 250,
                        }}
                        style={{ whiteSpace: 'nowrap' }}
                        rowClassName={() => 'editable-row'}
                        className="custom-row-height"
                    />
                </div>
            )}
        </Modal>
    );
};

export default DetailMutasiStock;
