import { login } from '../../api/auth';
import { encryptData } from '../../components/Global/Formatter';
import { NotifAlert } from '../../components/Global/ToastNotif';

const handleSignIn = async (values) => {
    // console.log('form values: ', values);

    const payload = {
        username: values.username,
        password: values.password,
        tenant: 1
    }

    // console.log('payload = ', payload);

    const response = await login(payload);

    // console.log(response);

    // return false
    if (response?.status == 200) {
        /* you can change this according to your authentication protocol */
        let token = JSON.stringify(response.data?.token);
        // let role = JSON.stringify(response.data?.user?.role_id);

        localStorage.setItem('token', token);
        response.data.auth = true;
        localStorage.setItem('session', encryptData(response?.data));
        // if (role === `${import.meta.env.VITE_ROLE_VENDOR}`) {
            // window.location.replace('/dashboard/home-vendor');
        // } else {
            window.location.replace('/master/product/0');
        // }
    } else {
        NotifAlert({
            icon: 'error',
            title: 'Gagal',
            message: response?.data?.message || 'Terjadi kesalahan saat menyimpan data.',
        });
    }
};

export default handleSignIn;
