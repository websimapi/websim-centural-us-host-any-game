let gamesData = {};

async function loadGamesData() {
    try {
        const indexResponse = await fetch('./data/index.json');
        const { categories } = await indexResponse.json();
        
        const categoryPromises = categories.map(categoryKey => 
            fetch(`./data/${categoryKey}.json`).then(res => res.json())
        );
        
        const categoryDataArray = await Promise.all(categoryPromises);

        gamesData = categories.reduce((acc, categoryKey, index) => {
            acc[categoryKey] = categoryDataArray[index];
            return acc;
        }, {});
        
        displayStats();
        displayCategories();
    } catch (error) {
        console.error('Error loading games data:', error);
        document.getElementById('categoriesContainer').innerHTML = '<div class="loading">Error loading games database.</div>';
    }
}

function displayStats() {
    let totalGames = 0;
    let totalCategories = Object.keys(gamesData).length;
    let platformsSet = new Set();
    
    Object.values(gamesData).forEach(category => {
        totalGames += category.games.length;
        category.games.forEach(game => {
            if (game.platforms) {
                game.platforms.forEach(platform => platformsSet.add(platform));
            }
        });
    });
    
    document.getElementById('totalGames').textContent = totalGames.toLocaleString();
    document.getElementById('totalCategories').textContent = totalCategories;
    document.getElementById('totalPlatforms').textContent = platformsSet.size;
}

function displayCategories() {
    const container = document.getElementById('categoriesContainer');
    container.innerHTML = '';
    
    Object.entries(gamesData).forEach(([categoryKey, category]) => {
        const card = document.createElement('div');
        card.className = 'category-card';
        card.innerHTML = `
            <div class="category-title">${category.name}</div>
            <div class="category-count">${category.games.length} games</div>
        `;
        card.addEventListener('click', () => {
            alert(`${category.name} category selected! Games: ${category.games.map(g => g.name).slice(0, 10).join(', ')}${category.games.length > 10 ? '...' : ''}`);
        });
        container.appendChild(card);
    });
}

// Search functionality
document.getElementById('gameSearch').addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    if (searchTerm.length < 2) {
        displayCategories();
        return;
    }
    
    const filteredGames = [];
    Object.values(gamesData).forEach(category => {
        category.games.forEach(game => {
            if (game.name.toLowerCase().includes(searchTerm) || 
                game.description.toLowerCase().includes(searchTerm)) {
                filteredGames.push({...game, category: category.name});
            }
        });
    });
    
    displaySearchResults(filteredGames);
});

function displaySearchResults(games) {
    const container = document.getElementById('categoriesContainer');
    container.innerHTML = '';
    
    if (games.length === 0) {
        container.innerHTML = '<div class="loading">No games found matching your search.</div>';
        return;
    }
    
    games.slice(0, 20).forEach(game => {
        const card = document.createElement('div');
        card.className = 'category-card';
        card.innerHTML = `
            <div class="category-title">${game.name}</div>
            <div class="category-count">${game.category} • ${game.min_players}-${game.max_players} players</div>
        `;
        container.appendChild(card);
    });
}

// Load data on page load
loadGamesData();