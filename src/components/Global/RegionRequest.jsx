import axios from 'axios';
import Swal from 'sweetalert2';

const RegionRequest = async (urlParams) => {
    try {
        const response = await axios.get(`/api/region/${urlParams.prefix}.json`, {
            timeout: 1000,
            headers: {
                'Accept': 'application/json',
            }
        });
        return response.data || [];
    } catch (error) {
        console.log('error', error);
        if (error.response) {
            console.error('Error Status:', error.response.status); // Status error, misal: 401
            console.error('Error Data:', error.response.data); // Detail pesan error
            console.error('Error Pesan:', error.response.data.message); //Pesan error
        } else {
            console.error('Error:', error.message);
        }
        Swal.fire({ icon: 'error', text: error });
    }
};

export { RegionRequest };
