import { useEffect, useState } from 'react';
import { Card, Row, Col, Typography, Select, Button, DatePicker, message, Spin, Flex, Image } from 'antd';
import bgHome from '../../assets/images/logo/bg-home.jpg';
import { getUserById } from '../../api/setting-user';
import { ResponsivePie } from '@nivo/pie';
import { ResponsiveLine } from '@nivo/line';
import { useMenuFullScreen, useBreadcrumb } from '../../layout/AppContext';
// import StatCard from './component/StatCard';
import {
    FileAddOutlined,
    SyncOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { getTotal, getTotalPermit, getTotalPermitPerYear } from '../../api/dashboard-home';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const { Text } = Typography;
const { Meta } = Card;
const { Option } = Select;
const { RangePicker } = DatePicker;

const Home = () => {
    const [value, setValue] = useState([]);
    const [permitSummary, setPermitSummary] = useState([]);
    const [permitJenisData, setPermitJenisData] = useState([]);
    const [dataLineChart, setDataLineChart] = useState([]);
    const [filterType, setFilterType] = useState('all'); // all, year, month, range
    const [selectedYear, setSelectedYear] = useState(dayjs().year());
    const [selectedMonth, setSelectedMonth] = useState(null);
    const [dateRange, setDateRange] = useState([null, null]);
    const [isPrinting, setIsPrinting] = useState(false);

    const currentYear = dayjs().year();
    const { setBreadcrumbItems } = useBreadcrumb();
    const { setMenuFullScreen } = useMenuFullScreen();

    const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth <= 768);
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            // getTotalData();
            setMenuFullScreen('home');
            setBreadcrumbItems([
                {
                    title: (
                        <Text strong style={{ fontSize: '14px' }}>
                            • Dashboard
                        </Text>
                    ),
                },
                {
                    title: (
                        <Text strong style={{ fontSize: '14px' }}>
                            Home
                        </Text>
                    ),
                },
            ]);
        } else {
            navigate('/signin');
        }
    }, []);

    useEffect(() => {
        getUser();
    }, []);

    const getUser = async () => {
        const userId = localStorage.getItem('user_id');
        try {
            const response = await getUserById(userId);
            const userFullName = response.data.data.user_fullname
            const firstName = userFullName.split(' ')[0];
            localStorage.setItem('first_name', firstName);
        } catch (error) {
            console.log(error);
        }
    };

    // useEffect(() => {
    //     getTotalData();
    //     if (filterType === 'year') {
    //         getLineChartData(selectedYear);
    //     } else {
    //         setDataLineChart([]); // Kosongkan line chart untuk filter lain
    //     }
    // }, [filterType, selectedYear, selectedMonth, dateRange]);

    // const buildQueryParams = () => {
    //     const params = {};
    //     if (filterType === 'year') {
    //         params.year = selectedYear;
    //     } else if (filterType === 'month') {
    //         if (!selectedMonth) return null;
    //         params.year = selectedYear;
    //         params.month = selectedMonth;
    //     } else if (filterType === 'range') {
    //         if (!dateRange[0] || !dateRange[1]) return null;
    //         params.start_date = dateRange[0].format('YYYY-MM-DD');
    //         params.end_date = dateRange[1].format('YYYY-MM-DD');
    //     }
    //     return params;
    // };

    // const getTotalData = async () => {
    //     const params = buildQueryParams();
    //     if (filterType !== 'all' && !params) {
    //         message.warning('Harap lengkapi filter sebelum memuat data.');
    //         return;
    //     }

    //     try {
    //         const queryString = new URLSearchParams(params).toString();
    //         const response = await getTotal(queryString);
    //         setValue(response.data.data);

    //         const responsePermit = await getTotalPermit(queryString);
    //         const jenisPermitList = responsePermit.data.data?.data || [];

    //         const mappedPermitChart = jenisPermitList.map((item) => {
    //             let color, label, id;
    //             switch (item.id_jenis_permit) {
    //                 case 1:
    //                     id = 'Permit Cold';
    //                     label = 'Permit Cold';
    //                     color = '#3498DB';
    //                     break;
    //                 case 2:
    //                     id = 'Permit Hot';
    //                     label = 'Permit Hot';
    //                     color = '#E74C3C';
    //                     break;
    //                 case 3:
    //                     id = 'Permit Confined Space';
    //                     label = 'Permit Confined Space';
    //                     color = '#95A5A6';
    //                     break;
    //                 default:
    //                     color = '#CCCCCC';
    //             }
    //             return { id, label, value: item.total, color };
    //         });

    //         setPermitJenisData(mappedPermitChart);

    //         const mappedPermitSummary = jenisPermitList.map((item) => {
    //             let color, label;
    //             switch (item.id_jenis_permit) {
    //                 case 1:
    //                     color = '#3498DB';
    //                     label = 'Cold';
    //                     break;
    //                 case 2:
    //                     color = '#E74C3C';
    //                     label = 'Hot';
    //                     break;
    //                 case 3:
    //                     color = '#95A5A6';
    //                     label = 'Confined';
    //                     break;
    //                 default:
    //                     color = '#CCCCCC';
    //                     label = item.nama_jenis_permit;
    //             }
    //             return { label, percent: item.percent, count: item.total, color };
    //         });

    //         setPermitSummary(mappedPermitSummary);
    //     } catch (error) {
    //         message.error('Gagal memuat data dashboard.');
    //         console.error('Error fetching data:', error);
    //     }
    // };

    // const getLineChartData = async (year) => {
    //     try {
    //         const response = await getTotalPermitPerYear(`year=${year}`);
    //         const monthsData = response.data.data.months;

    //         const monthNames = [
    //             'Jan',
    //             'Feb',
    //             'Mar',
    //             'Apr',
    //             'May',
    //             'Jun',
    //             'Jul',
    //             'Aug',
    //             'Sep',
    //             'Oct',
    //             'Nov',
    //             'Dec',
    //         ];

    //         const coldData = [];
    //         const hotData = [];
    //         const confinedData = [];
    //         const totalData = [];

    //         monthsData.forEach((item) => {
    //             const monthLabel = monthNames[item.month - 1] || item.month.toString();
    //             coldData.push({ x: monthLabel, y: item.breakdown['Form Cold Work Permit'] || 0 });
    //             hotData.push({ x: monthLabel, y: item.breakdown['Form Hot Work Permit'] || 0 });
    //             confinedData.push({
    //                 x: monthLabel,
    //                 y: item.breakdown['Form Confine Space Entry'] || 0,
    //             });
    //             totalData.push({ x: monthLabel, y: item.total_permits || 0 });
    //         });

    //         const finalData = [
    //             { id: 'Cold Permit', color: '#3498DB', data: coldData },
    //             { id: 'Hot Permit', color: '#E74C3C', data: hotData },
    //             { id: 'Confined Space Permit', color: '#95A5A6', data: confinedData },
    //             { id: 'Permit Total', color: '#2ECC71', data: totalData },
    //         ];

    //         setDataLineChart(finalData);
    //     } catch (error) {
    //         message.error('Gagal memuat data grafik tahunan.');
    //         console.error('Error fetching line chart data:', error);
    //     }
    // };

    // const stats = [
    //     {
    //         title: 'Permit Baru',
    //         value: value?.total_permit_baru,
    //         icon: <FileAddOutlined style={{ fontSize: 26, color: 'orange' }} />,
    //         bgColor: '#FFA500',
    //     },
    //     {
    //         title: 'Permit Berjalan',
    //         value: value?.total_permit_berjalan,
    //         icon: <SyncOutlined style={{ fontSize: 26, color: 'blue' }} />,
    //         bgColor: '#007BFF',
    //     },
    //     {
    //         title: 'Permit Selesai',
    //         value: value?.total_permit_selesai,
    //         icon: <CheckCircleOutlined style={{ fontSize: 26, color: 'green' }} />,
    //         bgColor: '#28A745',
    //     },
    //     {
    //         title: 'Rejected Permit',
    //         value: value?.total_permit_reject,
    //         icon: <CloseCircleOutlined style={{ fontSize: 26, color: 'red' }} />,
    //         bgColor: '#DC3545',
    //     },
    // ];

    // const vendorData = [
    //     {
    //         label: 'Approve',
    //         percent: value?.total_vendor_approve_percent,
    //         count: value?.total_vendor_approve || 0,
    //         color: '#009620ff',
    //     },
    //     {
    //         label: 'Unapprove',
    //         percent: value?.total_vendor_request_percent,
    //         count: value?.total_vendor_request || 0,
    //         color: '#e0a500ff',
    //     },
    //     {
    //         label: 'Rejected',
    //         percent: value?.total_vendor_reject_percent,
    //         count: value?.total_vendor_reject || 0,
    //         color: '#ff0000ff',
    //     },
    // ];

    // const pieChartData = [
    //     {
    //         id: 'Berjalan',
    //         label: 'Berjalan',
    //         value: value?.total_permit_berjalan,
    //         color: '#B39DDB',
    //     },
    //     { id: 'Selesai', label: 'Selesai', value: value?.total_permit_selesai, color: '#1DE9B6' },
    //     { id: 'Reject', label: 'Reject', value: value?.total_permit_reject, color: '#FF6F61' },
    //     { id: 'Baru', label: 'Baru', value: value?.total_permit_baru, color: '#FFD54F' },
    // ];

    // const permitData = permitSummary;

    // const handlePrintPDF = async () => {
    //     setIsPrinting(true);

    //     const input = document.getElementById('dashboard-content');
    //     const elementsToHide = input?.querySelectorAll('[data-hide-for-pdf]');
    //     const hiddenElements = [];

    //     if (!input) {
    //         message.error('Konten dashboard tidak ditemukan.');
    //         setIsPrinting(false);
    //         return;
    //     }

    //     try {
    //         elementsToHide?.forEach((el) => {
    //             hiddenElements.push({ el, originalDisplay: el.style.display });
    //             el.style.display = 'none';
    //         });

    //         const canvas = await html2canvas(input, { scale: 2, useCORS: true });
    //         const imgData = canvas.toDataURL('image/png');
    //         const pdf = new jsPDF('p', 'mm', 'a4');

    //         pdf.addImage(logo, 'PNG', 10, 10, 45, 25);
    //         pdf.setFontSize(10);
    //         pdf.setFont('helvetica', 'bold');
    //         pdf.text('DASHBOARD SYPIU', 190, 22, { align: 'right' });
    //         pdf.text('PERMIT ON HAND', 188, 27, { align: 'right' });

    //         const imgWidth = 195;
    //         const pageHeight = 295;
    //         const imgHeight = (canvas.height * imgWidth) / canvas.width;
    //         let heightLeft = imgHeight;
    //         let position = 30;

    //         pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);

    //         heightLeft -= pageHeight;

    //         while (heightLeft >= 0) {
    //             position = heightLeft - imgHeight;
    //             pdf.addPage();
    //             pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
    //             heightLeft -= pageHeight;
    //         }

    //         let fileName = 'Dashboard';
    //         if (filterType === 'year') fileName += `_Year_${selectedYear}`;
    //         else if (filterType === 'month') fileName += `_Month_${selectedYear}-${selectedMonth}`;
    //         else if (filterType === 'range')
    //             fileName += `_Range_${dateRange[0]?.format('YYYY-MM-DD')}_to_${dateRange[1]?.format(
    //                 'YYYY-MM-DD'
    //             )}`;
    //         else fileName += '_AllTime';

    //         pdf.save(`${fileName}.pdf`);
    //     } catch (error) {
    //         message.error('Gagal menghasilkan PDF.');
    //         console.error('Error generating PDF:', error);
    //     } finally {
    //         // BALIKKAN tampilannya
    //         hiddenElements.forEach(({ el, originalDisplay }) => {
    //             el.style.display = originalDisplay || '';
    //         });

    //         setIsPrinting(false);
    //     }
    // };

    // const renderFilterInputs = () => {
    //     const sharedStyle = {
    //         width: isMobile ? '100%' : 120,
    //         marginLeft: isMobile ? 0 : 8,
    //         marginTop: isMobile ? 8 : 0,
    //     };

    //     switch (filterType) {
    //         case 'year':
    //             return (
    //                 <Select
    //                     value={selectedYear}
    //                     style={sharedStyle}
    //                     onChange={(value) => setSelectedYear(value)}
    //                 >
    //                     {[...Array(10)].map((_, i) => {
    //                         const year = currentYear - i;
    //                         return (
    //                             <Option key={year} value={year}>
    //                                 {year}
    //                             </Option>
    //                         );
    //                     })}
    //                 </Select>
    //             );
    //         case 'month':
    //             return (
    //                 <>
    //                     <Select
    //                         value={selectedYear}
    //                         style={sharedStyle}
    //                         onChange={(value) => setSelectedYear(value)}
    //                     >
    //                         {[...Array(10)].map((_, i) => {
    //                             const year = currentYear - i;
    //                             return (
    //                                 <Option key={year} value={year}>
    //                                     {year}
    //                                 </Option>
    //                             );
    //                         })}
    //                     </Select>
    //                     <Select
    //                         value={selectedMonth}
    //                         style={sharedStyle}
    //                         onChange={(value) => setSelectedMonth(value)}
    //                         placeholder="Pilih Bulan"
    //                     >
    //                         {[...Array(12)].map((_, i) => (
    //                             <Option key={i + 1} value={i + 1}>
    //                                 {dayjs().month(i).format('MMMM')}
    //                             </Option>
    //                         ))}
    //                     </Select>
    //                 </>
    //             );
    //         case 'range':
    //             return (
    //                 <RangePicker
    //                     value={dateRange}
    //                     style={{
    //                         width: isMobile ? '100%' : 300,
    //                         marginTop: isMobile ? 8 : 0,
    //                         marginLeft: isMobile ? 0 : 8,
    //                     }}
    //                     onChange={(dates) => setDateRange(dates)}
    //                 />
    //             );

    //         default:
    //             return null;
    //     }
    // };

    return (
        // <Card>
        // </Card>
        <Flex align="center" justify="center">
            <Image
                src={bgHome}
                height={'100%'}
                width={'100%'}
                preview={false}
                alt="logo-login"
            />
        </Flex>
    );
};

export default Home;
