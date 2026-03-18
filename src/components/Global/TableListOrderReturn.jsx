import React, { memo, useState, useEffect } from 'react';
import { Table, Pagination, Row, Col, Card, Grid, Button, Typography, Tag } from 'antd';
import {
    PlusOutlined,
    FilterOutlined,
    EditOutlined,
    DeleteOutlined,
    EyeOutlined,
    SearchOutlined,
    FilePdfOutlined,
} from '@ant-design/icons';
import { setFilterData } from './DataFilter';

const { Text } = Typography;

const TableLisrOrderReturn = memo(function TableLisrOrderReturn({ 
    getData, 
    queryParams, 
    columns, 
    triger, 
    mobile, 
    rowSelection, 
    onSelectionChange
}) {
    const [gridLoading, setGridLoading] = useState(false);
    const [data, setData] = useState([]);
    const [pagingResponse, setPagingResponse] = useState({
        totalData: '',
        perPage: '',
        totalPage: '',
    });
    const [pagination, setPagination] = useState({
        current: 1,
        limit: 10,
        total: 0,
    });

    const [selectedRowKeys, setSelectedRowKeys] = useState([]);
    const [selectedRows, setSelectedRows] = useState([]);

    const { useBreakpoint } = Grid;

    useEffect(() => {
        filter(1, 10);
    }, [triger]);

    // Reset selection ketika data berubah
    useEffect(() => {
        setSelectedRowKeys([]);
        setSelectedRows([]);
        if (onSelectionChange) {
            onSelectionChange([], []);
        }
    }, [data]);

    const filter = async (currentPage, pageSize) => {
        setGridLoading(true);

        const paging = {
            page: currentPage,
            limit: pageSize,
        };

        const param = new URLSearchParams({ ...paging, ...queryParams });

        const resData = await getData(param);
        if (resData) {
            setTimeout(() => {
                setGridLoading(false);
            }, 900);
        }

        setData(resData.data.data ?? []);
        setFilterData(resData.data.data ?? []);

        if (resData.status == 200) {
            setPagingResponse({
                totalData: resData.data.total,
                perPage: resData.data.paging.page_total,
                totalPage: resData.data.paging.limit,
            });

            setPagination((prev) => ({
                ...prev,
                current: resData.data.paging.page,
                limit: resData.data.paging.limit,
                total: resData.data.paging.total,
            }));
        }
    };

    const handlePaginationChange = (page, pageSize) => {
        setPagination((prev) => ({
            ...prev,
            current: page,
            pageSize,
        }));
        filter(page, pageSize);
    };

    const handleRowClick = (record, e) => {
        // Abaikan jika mengklik checkbox atau elemen input lainnya
        if (e.target.tagName === 'INPUT' || e.target.closest('input')) {
            return;
        }
        
        const key = record.order_id;
        
        // Jika baris yang sama diklik lagi, batalkan seleksi
        if (selectedRowKeys === key) {
            setSelectedRowKeys(null);
            setSelectedRows(null);
            
            if (onSelectionChange) {
                onSelectionChange(null, null);
            }
        } else {
            // Pilih baris baru
            setSelectedRowKeys(key);
            setSelectedRows(record);
            
            if (onSelectionChange) {
                onSelectionChange(key, record);
            }
        }
    };

    const rowProps = (record) => {
        const isSelected = selectedRowKeys === record.order_id;
        
        return {
            onClick: (e) => {
                handleRowClick(record, e);
            },
            style: {
                cursor: 'pointer',
                backgroundColor: isSelected ? '#e6f7ff' : 'inherit',
            },
        };
    };

    const rowSelectionConfig = {
        columnTitle: 'Pilih',
        type: 'radio', // Gunakan radio button untuk single selection
        selectedRowKeys: selectedRowKeys ? [selectedRowKeys] : [],
        onChange: (selectedKeys, selectedRows) => {
            const key = selectedKeys.length > 0 ? selectedKeys[0] : null;
            const row = selectedRows.length > 0 ? selectedRows[0] : null;
            
            setSelectedRowKeys(key);
            setSelectedRows(row);
            
            if (onSelectionChange) {
                onSelectionChange(key, row);
            }
        },
        columnWidth: '5%',
        getCheckboxProps: () => ({ 
            onClick: e => e.stopPropagation() 
        }),
    };

    const screens = useBreakpoint();
    const isMobile = !screens.md; // kalau kurang dari md (768px) dianggap mobile

    return (
        <div>
            {isMobile && mobile ? (
                <Row gutter={24}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {data.map((item) => (
                            <Card
                                key={item.id}
                                title={
                                    (mobile.r1 || mobile.r2) && (
                                        <div
                                            style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                            }}
                                        >
                                            {mobile.r1 && (
                                                <span style={mobile.r1.style ?? {}}>
                                                    {item[mobile.r1.name] ?? mobile.r1.text ?? ''}
                                                </span>
                                            )}
                                            {mobile.r2 && (
                                                <Tag
                                                    color={mobile.r2.color ?? ''}
                                                    style={mobile.r2.style ?? {}}
                                                >
                                                    {item[mobile.r2.name] ?? mobile.r2.text ?? ''}
                                                </Tag>
                                            )}
                                        </div>
                                    )
                                }
                                style={{ width: '100%' }}
                            >
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                    {mobile.r3 && mobile.r4 && (
                                        <div
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 8,
                                                justifyContent: 'space-between',
                                            }}
                                        >
                                            <Text
                                                type={mobile.r3 ? mobile.r3.type ?? 'primary' : ''}
                                                style={mobile.r3 ? mobile.r3.style ?? {} : {}}
                                            >
                                                {item[mobile.r3 ? mobile.r3.name : ''] ?? ''}
                                            </Text>
                                            <Text style={mobile.r4 ? mobile.r4.style ?? {} : {}}>
                                                {item[mobile.r4 ? mobile.r4.name : ''] ?? ''}
                                            </Text>
                                        </div>
                                    )}
                                    {mobile.r5 && (
                                        <Text
                                            type={mobile.r5 ? mobile.r5.type ?? 'secondary' : ''}
                                            style={mobile.r5 ? mobile.r5.style ?? {} : {}}
                                        >
                                            {item[mobile.r5 ? mobile.r5.name : ''] ?? ''}
                                        </Text>
                                    )}
                                </div>
                                {mobile.r6 && (
                                    <div>
                                        <Text
                                            type={mobile.r6 ? mobile.r6.type ?? 'primary' : ''}
                                            style={mobile.r6 ? mobile.r6.style ?? {} : {}}
                                        >
                                            {item[mobile.r6 ? mobile.r6.name : ''] ?? ''}
                                        </Text>
                                    </div>
                                )}
                                <div
                                    style={{
                                        marginTop: 16,
                                        borderTop: '1px solid #f0f0f0',
                                        paddingTop: 8,
                                        textAlign: 'right',
                                    }}
                                >
                                    <Button
                                        type="primary"
                                        size="small"
                                        shape="round"
                                        icon={<EyeOutlined />}
                                        onClick={(e) => {
                                            mobile.action(item);
                                        }}
                                    >
                                        Detail
                                    </Button>
                                </div>
                            </Card>
                        ))}
                    </div>
                </Row>
            ) : (
                <Row gutter={24}>
                    {/* TABLE */}
                    <Table
                        rowSelection={rowSelectionConfig}
                        columns={columns}
                        dataSource={data.map((item, index) => ({ ...item, key: item.order_id }))}
                        onRow={rowProps}
                        pagination={false}
                        loading={gridLoading}
                        bordered
                        scroll={{
                            x: '100%',
                            y: 820,
                        }}
                        style={{whiteSpace: 'nowrap'}}
                        className="custom-row-height"
                    />

                    {/* PAGINATION */}
                    <Col xs={24} sm={24} md={24} lg={24} xl={24} style={{ marginTop: '16px', padding: '0px'}}>
                        <Row justify={'space-between'}>
                            <div>
                                Menampilkan {pagingResponse.totalData} Data dari {pagingResponse.perPage} Halaman
                            </div>

                            <div>
                                <Pagination
                                    showSizeChanger
                                    onChange={handlePaginationChange}
                                    onShowSizeChange={handlePaginationChange}
                                    current={pagination.current}
                                    pageSize={pagination.limit}
                                    total={pagination.total}
                                />
                            </div>
                        </Row>
                    </Col>
                </Row>
            )}
        </div>
    );
});

export default TableLisrOrderReturn;