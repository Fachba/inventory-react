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
import dayjs from 'dayjs';

const { Text } = Typography;

const defCard = {
    r1: {
        style: { fontWeight: 'bold', fontSize: 13 },
        type: 'primary',
        color: '',
        text: 'Cold Work Permit',
        name: '',
    },
    r2: {
        style: { marginLeft: 8, fontSize: 13 },
        type: 'primary',
        color: 'success',
        text: 'Pengajuan',
        name: '',
    },
    r3: {
        style: { fontSize: 12 },
        type: 'secondary',
        color: '',
        text: 'No. IVR/20250203/XXV/III',
        name: '',
    },
    r4: {
        style: { fontSize: 12 },
        type: 'primary',
        color: '',
        text: '3 Feb 2025',
        name: '',
    },
    r5: {
        style: { fontSize: 12 },
        type: 'primary',
        color: '',
        text: 'Lokasi Gudang Robang',
        name: '',
    },
    r6: {
        style: { fontSize: 12 },
        type: 'primary',
        color: '',
        text: 'maka tambahkan user tersebut dalam user_partner dengan partner baru yang ditambahkan diatas',
        name: '',
    },
    action: (e) => {},
};

const TableListInputStockOpname = memo(function TableListInputStockOpname({
    getData,
    queryParams,
    columns,
    triger,
    mobile,
    rowSelection = null,
    stockOpnameId = 0,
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
        limit: 100,
        total: 0,
    });

    const { useBreakpoint } = Grid;

    useEffect(() => {
        filter(1, 100);
    }, [triger]);

    const filter = async (currentPage, pageSize) => {
        setGridLoading(true);

        const paging = {
            page: currentPage,
            limit: pageSize,
        };

        const param = new URLSearchParams({ ...paging, ...queryParams });

        const resData = await getData(stockOpnameId, param);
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

    const screens = useBreakpoint();

    const isMobile = !screens.md; // kalau kurang dari md (768px) dianggap mobile

    return (
        <div>
            {isMobile && mobile ? (
                <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                    {/* Tombol paging */}
                    <div style={{ marginBottom: 12, textAlign: 'center' }}></div>
                    <Row gutter={24}>
                        <Pagination
                            current={pagination.current}
                            pageSize={pagination.limit}
                            total={pagination.total}
                            onChange={handlePaginationChange}
                            onShowSizeChange={handlePaginationChange}
                            size="default"
                            showSizeChanger={true} // 👈 paksa muncul
                            pageSizeOptions={['5', '10', '20', '50', '100', '500', '1000']}
                            responsive={false}
                        />
                    </Row>

                    <Row gutter={24}>
                        <div
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '16px',
                                maxHeight: '500px', // 👈 tinggi maksimum scroll area
                                overflowY: 'auto', // 👈 aktifkan scroll
                                paddingRight: '8px', // biar konten gak ketimpa scrollbar
                            }}
                        >
                            {data.map((item) => (
                                <Card
                                    key={item.id}
                                    title={
                                        <div
                                            style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                            }}
                                        >
                                            <span style={mobile.r1.style ?? {}}>
                                                {item['product_name'] ?? ''}
                                            </span>
                                            <Tag
                                                color={!item['physical_stock'] ? 'red' : 'green'}
                                                style={mobile.r2.style ?? {}}
                                            >
                                                {!item['physical_stock'] ? 'Draft' : 'Complete'}
                                            </Tag>
                                        </div>
                                    }
                                    style={{ width: '100%' }}
                                >
                                    <div
                                        style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
                                    >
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
                                                Stok Sistem :{` ${item['system_stock'] ?? '-'}`}
                                            </Text>
                                            <Text style={mobile.r4 ? mobile.r4.style ?? {} : {}}>
                                                Stok Fisik :{` ${item['physical_stock'] ?? '-'}`}
                                            </Text>
                                        </div>

                                        <Text
                                            type={mobile.r6 ? mobile.r6.type ?? 'primary' : ''}
                                            style={mobile.r6 ? mobile.r6.style ?? {} : {}}
                                        >
                                            Last Change :{` ${item['updated_by_name'] ?? '-'}`}
                                        </Text>
                                    </div>
                                    <div>
                                        <Text
                                            type={mobile.r5 ? mobile.r5.type ?? 'secondary' : ''}
                                            style={mobile.r5 ? mobile.r5.style ?? {} : {}}
                                        >
                                            Last Update :
                                            {` ${
                                                dayjs(item['updated_at']).format(
                                                    'DD-MM-YYYY HH:mm'
                                                ) ?? '-'
                                            }`}
                                        </Text>
                                    </div>
                                    <div
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'flex-end',
                                            gap: '8px', // kasih jarak antar tombol
                                            marginTop: 16,
                                            borderTop: '1px solid #f0f0f0',
                                            paddingTop: 8,
                                        }}
                                    >
                                        <Button
                                            style={{ backgroundColor: 'green' }}
                                            type="primary"
                                            size="small"
                                            shape="round"
                                            // icon={<EditOutlined />}
                                            onClick={(e) => {
                                                mobile.actionStock(item, item.system_stock);
                                            }}
                                        >
                                            Stok Sesuai
                                        </Button>
                                        <Button
                                            danger
                                            type="primary"
                                            size="small"
                                            shape="round"
                                            // icon={<EditOutlined />}
                                            onClick={(e) => {
                                                mobile.actionStock(item, 0);
                                            }}
                                        >
                                            Stok Kosong
                                        </Button>
                                        <Button
                                            type="primary"
                                            size="small"
                                            shape="round"
                                            icon={<EditOutlined />}
                                            onClick={(e) => {
                                                mobile.actionEdit(item);
                                            }}
                                        >
                                            Input Stok
                                        </Button>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </Row>
                </div>
            ) : (
                <Row gutter={24}>
                    {/* TABLE */}
                    <Table
                        rowSelection={rowSelection || null}
                        columns={columns}
                        dataSource={data.map((item, index) => ({ ...item, key: index }))}
                        pagination={false}
                        loading={gridLoading}
                        bordered
                        size="small"
                        scroll={{
                            x: '100%',
                            y: 820,
                        }}
                    />

                    {/* PAGINATION */}
                    <Col xs={24} sm={24} md={24} lg={24} xl={24} style={{ marginTop: '16px' }}>
                        <Row>
                            <Col xs={19} sm={19} md={19} lg={19} xl={19}>
                                <div
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'flex-start',
                                        alignItems: 'center',
                                    }}
                                >
                                    Menampilkan {pagingResponse.totalData} Data dari{' '}
                                    {pagingResponse.perPage} Halaman
                                </div>
                            </Col>

                            <Col xs={5} sm={5} md={5} lg={5} xl={5}>
                                <div
                                    style={{
                                        position: 'fixed',
                                        right: '30px',
                                        zIndex: 1000,
                                        borderRadius: '8px',
                                    }}
                                >
                                    <Pagination
                                        showSizeChanger
                                        onChange={handlePaginationChange}
                                        onShowSizeChange={handlePaginationChange}
                                        current={pagination.current}
                                        pageSize={pagination.limit}
                                        total={pagination.total}
                                    />
                                </div>
                            </Col>
                        </Row>
                    </Col>
                </Row>
            )}
        </div>
    );
});

export default TableListInputStockOpname;
