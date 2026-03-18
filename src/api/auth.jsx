import { SendRequest } from '../components/Global/ApiRequest';
import RegistrationRequest from '../components/Global/RegisterRequest';

const login = async (params) => {
    const response = await SendRequest({
        method: 'post',
        prefix: `auth/login`,
        params: params,
    });
    return response || [];
};

export { login};
