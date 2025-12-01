import '../../../core/pwa.js';
import { PlantService } from '../../../core/services/plant-service.js';
import { StatusUtils } from '../../../core/utils/formatters.js';

const gridContainer = document.querySelector('.grid');

async function loadPlants() {
    try {
        const plants = await PlantService.getPlants();
        
        if (gridContainer) {
            gridContainer.innerHTML = plants.map(plant => `
                <div class="plant-card animate-fade-in opacity-0 flex flex-col rounded-xl bg-white dark:bg-gray-800 shadow-sm hover:shadow-md transition-all border border-gray-100 dark:border-gray-700 p-4 group cursor-pointer" onclick="window.location.href='../details/index.html?id=${plant.id}'">
                    <div class="w-full flex justify-between items-start mb-4">
                        <div class="w-16 h-16 bg-center bg-no-repeat bg-contain group-hover:scale-110 transition-transform duration-300"
                            style='background-image: url("${plant.image}");'>
                        </div>
                        <div class="size-3 rounded-full bg-${StatusUtils.getStatusColor(plant.status)} mt-1 ring-2 ring-white dark:ring-gray-800"></div>
                    </div>
                    <div class="flex flex-col flex-1 justify-end gap-1">
                        <p class="text-gray-800 dark:text-gray-200 text-base font-medium leading-normal truncate">${plant.name}</p>
                        <p class="text-gray-600 dark:text-gray-400 text-xl font-bold leading-normal">${plant.humidity}%</p>
                    </div>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Erro ao carregar plantas:', error);
    }
}

loadPlants();