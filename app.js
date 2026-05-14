// Main Application Logic
class EquipmentApp {
    constructor() {
        this.allEquipment = equipmentDatabase;
        this.filteredEquipment = [...this.allEquipment];
        this.currentView = 'icon'; // icon or list
        this.currentFilters = {
            search: '',
            type: '',
            rarity: '',
            location: ''
        };
        
        this.init();
    }

    init() {
        this.cacheDOM();
        this.populateLocationFilter();
        this.bindEvents();
        this.render();
    }

    cacheDOM() {
        this.searchInput = document.getElementById('searchInput');
        this.typeFilter = document.getElementById('typeFilter');
        this.rarityFilter = document.getElementById('rarityFilter');
        this.locationFilter = document.getElementById('locationFilter');
        this.iconViewBtn = document.getElementById('iconViewBtn');
        this.listViewBtn = document.getElementById('listViewBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.content = document.getElementById('content');
        this.resultCount = document.getElementById('resultCount');
    }

    bindEvents() {
        this.searchInput.addEventListener('input', (e) => this.handleSearch(e));
        this.typeFilter.addEventListener('change', (e) => this.handleFilter(e));
        this.rarityFilter.addEventListener('change', (e) => this.handleFilter(e));
        this.locationFilter.addEventListener('change', (e) => this.handleFilter(e));
        this.iconViewBtn.addEventListener('click', () => this.switchView('icon'));
        this.listViewBtn.addEventListener('click', () => this.switchView('list'));
        this.resetBtn.addEventListener('click', () => this.resetFilters());
    }

    populateLocationFilter() {
        const locations = new Set(this.allEquipment.map(item => item.location));
        const sortedLocations = Array.from(locations).sort();
        
        sortedLocations.forEach(location => {
            const option = document.createElement('option');
            option.value = location;
            option.textContent = location;
            this.locationFilter.appendChild(option);
        });
    }

    handleSearch(e) {
        this.currentFilters.search = e.target.value.toLowerCase();
        this.applyFilters();
    }

    handleFilter(e) {
        const filterId = e.target.id;
        
        if (filterId === 'typeFilter') {
            this.currentFilters.type = e.target.value;
        } else if (filterId === 'rarityFilter') {
            this.currentFilters.rarity = e.target.value;
        } else if (filterId === 'locationFilter') {
            this.currentFilters.location = e.target.value;
        }
        
        this.applyFilters();
    }

    applyFilters() {
        this.filteredEquipment = this.allEquipment.filter(item => {
            // Search filter
            if (this.currentFilters.search) {
                const searchMatch = item.name.toLowerCase().includes(this.currentFilters.search) ||
                                  item.effect.toLowerCase().includes(this.currentFilters.search);
                if (!searchMatch) return false;
            }

            // Type filter
            if (this.currentFilters.type && item.type !== this.currentFilters.type) {
                return false;
            }

            // Rarity filter
            if (this.currentFilters.rarity && item.rarity !== this.currentFilters.rarity) {
                return false;
            }

            // Location filter
            if (this.currentFilters.location) {
                const locations = item.location.split(', ');
                if (!locations.includes(this.currentFilters.location)) {
                    return false;
                }
            }

            return true;
        });

        this.render();
    }

    switchView(view) {
        this.currentView = view;
        
        // Update button states
        if (view === 'icon') {
            this.iconViewBtn.classList.add('active');
            this.listViewBtn.classList.remove('active');
            this.content.classList.remove('list-view');
            this.content.classList.add('icon-view');
        } else {
            this.listViewBtn.classList.add('active');
            this.iconViewBtn.classList.remove('active');
            this.content.classList.remove('icon-view');
            this.content.classList.add('list-view');
        }
        
        this.render();
    }

    resetFilters() {
        this.currentFilters = {
            search: '',
            type: '',
            rarity: '',
            location: ''
        };
        
        this.searchInput.value = '';
        this.typeFilter.value = '';
        this.rarityFilter.value = '';
        this.locationFilter.value = '';
        
        this.applyFilters();
    }

    createCardHTML(item) {
        const rarityClass = item.rarity.toLowerCase().replace(' ', '-');
        const imageUrl = item.image || `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Crect fill='%23333' width='200' height='200'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%23666' font-size='24'%3E${encodeURIComponent(item.icon)}%3C/text%3E%3C/svg%3E`;
        
        if (this.currentView === 'icon') {
            return `
                <div class="card">
                    <div class="card-image">
                        <img src="${imageUrl}" alt="${item.name}" onerror="this.innerHTML='${item.icon}'">
                    </div>
                    <div class="card-body">
                        <h3 class="card-title">${item.name}</h3>
                        <span class="card-rarity ${rarityClass}">${item.rarity}</span>
                        <p class="card-effect">${item.effect}</p>
                        <div class="card-stats">${this.formatStats(item)}</div>
                        <div class="card-location">${item.location}</div>
                    </div>
                </div>
            `;
        } else {
            return `
                <div class="card">
                    <div class="card-image">
                        <img src="${imageUrl}" alt="${item.name}" onerror="this.innerHTML='${item.icon}'">
                    </div>
                    <div class="card-body">
                        <h3 class="card-title">${item.name}</h3>
                        <span class="card-rarity ${rarityClass}">${item.rarity}</span>
                        <p class="card-effect">${item.effect}</p>
                        <div class="card-bottom">
                            <div class="card-stats">${this.formatStats(item)}</div>
                            <div class="card-location">${item.location}</div>
                        </div>
                    </div>
                </div>
            `;
        }
    }

    formatStats(item) {
        const statLabel = item.type === 'Weapon' ? 'ATK' : item.type === 'Armor' ? 'DEF' : 'HP';
        return `<span>${statLabel}:</span> ${item.stats}`;
    }

    render() {
        this.content.innerHTML = '';
        
        if (this.filteredEquipment.length === 0) {
            this.content.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">🔍</div>
                    <h3 class="empty-state-title">No Equipment Found</h3>
                    <p class="empty-state-text">Try adjusting your filters or search terms</p>
                </div>
            `;
        } else {
            this.filteredEquipment.forEach(item => {
                const cardHTML = this.createCardHTML(item);
                this.content.innerHTML += cardHTML;
            });
        }
        
        this.updateResultCount();
    }

    updateResultCount() {
        const total = this.allEquipment.length;
        const current = this.filteredEquipment.length;
        
        if (current === total) {
            this.resultCount.textContent = `Showing all ${total} equipment`;
        } else {
            this.resultCount.textContent = `Showing ${current} of ${total} equipment`;
        }
    }
}

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new EquipmentApp();
});
