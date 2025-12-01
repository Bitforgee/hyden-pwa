import { PlantService } from '../../../core/services/plant-service.js';
import { StatusUtils, DateUtils } from '../../../core/utils/formatters.js';

async function loadPlantDetails() {
    const params = new URLSearchParams(window.location.search);
    const plantId = params.get('id'); // Pega o ID da URL

    // Se não tiver ID, pega o primeiro (fallback do mock)
    const plant = await PlantService.getPlantById(plantId);

    if (!plant) return;

    // Atualiza UI
    document.querySelector('h1').textContent = plant.name;
    
    // Imagem
    const imgContainer = document.querySelector('.h-full.w-full.bg-cover');
    if (imgContainer) imgContainer.style.backgroundImage = `url('${plant.image}')`;

    // Umidade
    const humidityText = document.querySelector('.text-6xl');
    if (humidityText) humidityText.textContent = `${plant.humidity}%`;
    
    const humidityBar = document.querySelector('.h-2\.5');
    if (humidityBar) humidityBar.style.width = `${plant.humidity}%`;

    // Status
    const statusContainer = document.querySelector('.bg-status-ok\/10');
    if (statusContainer) {
        // Remove classes antigas
        statusContainer.className = `flex h-10 sm:h-12 shrink-0 items-center justify-center gap-x-2 rounded-full px-6 py-2 border bg-${StatusUtils.getStatusColor(plant.status)}/10 border-${StatusUtils.getStatusColor(plant.status)}/20`;
        
        const statusIcon = statusContainer.querySelector('span');
        if (statusIcon) {
            statusIcon.className = `material-symbols-outlined text-xl text-${StatusUtils.getStatusColor(plant.status)}`;
        }

        const statusText = statusContainer.querySelector('p');
        if (statusText) {
            statusText.className = `text-base sm:text-lg font-semibold text-${StatusUtils.getStatusColor(plant.status)}`;
            statusText.textContent = StatusUtils.getStatusLabel(plant.status);
        }
    }

    // Última Rega
    const lastWateredText = document.querySelectorAll('p.text-lg.sm\:text-xl')[0]; // Seleciona pelo estilo do texto da data
    if (lastWateredText) {
        lastWateredText.textContent = DateUtils.formatDateTime(plant.lastWatered);
    }
}

loadPlantDetails();