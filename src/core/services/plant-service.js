import { AppConfig } from '../config/app-config.js';
import { ApiClient } from './api-client.js';

export class PlantService {

    /**
     * Retorna a lista de plantas do usuário
     */
    static async getPlants() {
        if (AppConfig.USE_MOCK_DATA) {
            await ApiClient._simulateDelay();
            return [
                {
                    id: 1,
                    name: 'Monstera',
                    scientificName: 'Monstera Deliciosa',
                    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDPCvl3UPlG0IW-YlBjMhVvz9exsviXfxwJSRJTv7TMt9jLzRJ9lhzHi2n7lLj17ANKsVfDO8p3tcl1uDZqjbsZaJ6D_WruUQiQh-dvDKy4cgNkHe_auNCwo-3S9FmtfVH5GkzNADcB1zD7wd3sBKvxLKEPuJMY62o_k0T7ceO2UBYHKnM8u2yYpXxS5cgdK8NVHPO4gAHR-etQwgFzH-pZqr0RKoxmlc1erq8ufjmSn2dOl7Daqut28nq7G10sSe9sgvhAIpjCq-o',
                    humidity: 75,
                    status: 'healthy', // healthy, warning, critical
                    lastWatered: '2025-02-18T14:32:00'
                },
                {
                    id: 2,
                    name: 'Sansevieria',
                    scientificName: 'Sansevieria Trifasciata',
                    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAyk6nROp8AsHa2sMTwrLSXfozxE2N1dqkaPj-YsUaUR7oUAVlZL4911l5i8H7YWhTr7fxXdn1fYlpGqZPlU8a258MlPTgcto855vaEbtUxLQCJ4v-guR97D0hEf_JoJHfkyJllJXhO1HvZgm9aTc0MGKXsRX2W0CXHx6oZ2j39JYMxCuBcsz-KIBpR1DIvGOAIHttv5_CUm8oo71RSieKet87MWm06MtpYYjTiP57a_56FVHGaNsa8k_5SPaBaTuJ-y54V5u2ux6I',
                    humidity: 45,
                    status: 'warning',
                    lastWatered: '2025-02-15T09:00:00'
                },
                {
                    id: 3,
                    name: 'Orquídea',
                    scientificName: 'Phalaenopsis',
                    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB1LB43DTLa72kJM06QilgPbLXCeISn5rqna8eTqWuiHr7ubITs25YW-x0Kw0hNeP79BWK7uG_HCH7DDMzE1VZH_RJUQ_MULLMEVzWyB7l8zXLItUS8hNr35f3dj2SQjMZgOZJgap2RkIc6V4VtbUbd4mVrGhjiWP2A9vRPHMB3NyhmqtseE5y-vMsVIT3QKHwLqs6GDJQmLSoT9QYYbx7AI6JBVR3NXv0vj9GMmuspOdJ6yTaC-3UsFGCoifQCTJs5U6nyj3rD-RE',
                    humidity: 25,
                    status: 'critical',
                    lastWatered: '2025-02-10T10:00:00'
                },
                {
                    id: 4,
                    name: 'Zamioculca',
                    scientificName: 'Zamioculcas Zamiifolia',
                    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBsZsCRUOswTxGmhbFj2qwoA2F1ZqfTkY9oDRHC4eighkleicKfSXecQSbKNyi7V5lssQQp_OMM-4JLtUuQquQj_CVFYYjedFCKeZbd_FfSaEjOr1aIEsGkg_YmkMUUnMTh7hV4fO2O6VUpyYCt_e_5-p1pnx4uZ6S0aWInHu7778DKs1l6sE60nqFkrl4Bl_fN7WX5sBmPlzj-Ov9ydx2Z-P190-QsZghuQiwwop0veovaz7zih4JFzneDqudxZzlhuCkdaAhtYUM',
                    humidity: 90,
                    status: 'healthy',
                    lastWatered: '2025-02-18T08:00:00'
                }
            ];
        }
        return ApiClient.get('/plants');
    }

    static async getPlantById(id) {
        const plants = await this.getPlants();
        return plants.find(p => p.id == id) || plants[0];
    }
}
