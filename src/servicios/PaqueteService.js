import axios from 'axios';
import { API_URL } from '../Configuracion';


const PaqueteService = {

API_URL : API_URL,
  finAll: async () => {
    const response = await axios.get(`${PaqueteService.API_URL}/paquete`);
    return response.data;
  },
         getById:async (id)=>{
         try {
            const response = await axios.get(`${PaqueteService.API_URL}/paquete/${id}`);
            return response.data;
        } catch (error) {
            console.error("Error al obtener el paquete", error);
        }
    },
    save:async(paquete)=>{
         try {
            const response = await axios.post(`${PaqueteService.API_URL}/paquete`,paquete);
            return response.data;
        } catch (error) {
            console.error("Error al obtener el paquete", error);
        }
    },
    delete:async(id)=>{
         try {
            const response = await axios.delete(`${PaqueteService.API_URL}/paquete/${id}`);
            return response.data;
        } catch (error) {
            console.error("Error al obtener el paquete", error);
        }
    },
    
    update : async(id,paquete)=>{
           try {
             const response = await axios.put(`${PaqueteService.API_URL}/paquete/${id}`,paquete);
               return response.data;
              
        } catch (error) {
            console.error("Error al obtener el paquete", error);
        }
    }
};
export default PaqueteService;
