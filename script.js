let gamesData = {};
let allGames = [];

async function loadGamesData() {
    try {
        const container = document.getElementById('contentContainer');
        const indexResponse = await fetch('./data/index.json');
        const { categories } = await indexResponse.json();
        
        const categoryPromises = categories.map(categoryKey => 
            fetch(`./data/${categoryKey}.json`).then(res => res.json())
        );
        
        const categoryDataArray = await Promise.all(categoryPromises);

        gamesData = categories.reduce((acc, categoryKey, index) => {
            const categoryData = categoryDataArray[index];
            categoryData.games.forEach(game => {
                allGames.push({ ...game, category: categoryData.name, categoryKey });
            });
            acc[categoryKey] = categoryData;
            return acc;
        }, {});
        
        displayStats();
        displayCategories();
    } catch (error) {
        console.error('Error loading games data:', error);
        document.getElementById('contentContainer').innerHTML = '<div class="loading">Error loading games database.</div>';
    }
}

function displayStats() {
    let totalGames = allGames.length;
    let totalCategories = Object.keys(gamesData).length;
    let platformsSet = new Set();
    
    allGames.forEach(game => {
        if (game.platforms) {
            game.platforms.forEach(platform => platformsSet.add(platform));
        }
    });
    
    document.getElementById('totalGames').textContent = totalGames.toLocaleString();
    document.getElementById('totalCategories').textContent = totalCategories;
    document.getElementById('totalPlatforms').textContent = platformsSet.size;
}

function displayCategories() {
    const container = document.getElementById('contentContainer');
    container.innerHTML = '';
    
    Object.entries(gamesData).forEach(([categoryKey, category]) => {
        const card = document.createElement('div');
        card.className = 'category-card';
        card.innerHTML = `
            <div class="category-title">${category.name}</div>
            <div class="category-count">${category.games.length} games</div>
        `;
        card.addEventListener('click', () => {
            displayGames(category.games, category.name);
        });
        container.appendChild(card);
    });
}

function displayGames(games, title) {
    const container = document.getElementById('contentContainer');
    container.innerHTML = '';

    const header = document.createElement('div');
    header.className = 'page-header';
    header.innerHTML = `
        <h2 class="page-title">${title}</h2>
        <button class="back-button">← Back to Categories</button>
    `;
    header.querySelector('.back-button').addEventListener('click', () => {
        document.getElementById('gameSearch').value = '';
        displayCategories();
    });
    container.appendChild(header);

    if (games.length === 0) {
        container.innerHTML += '<div class="loading">No games found.</div>';
        return;
    }

    games.forEach(game => {
        const card = document.createElement('div');
        card.className = 'game-card';

        const platformsHTML = game.platforms.map(p => `<span class="tag">${p}</span>`).join('');

        card.innerHTML = `
            <div>
                <div class="game-title">${game.name}</div>
                <p class="game-description">${game.description}</p>
            </div>
            <div>
                 <div class="game-tags">
                    <span class="tag">${game.genre}</span>
                    ${platformsHTML}
                </div>
                <div class="game-meta">
                    <span>👥 ${game.min_players}-${game.max_players} players</span>
                    <span class="difficulty difficulty-${game.difficulty}">${game.difficulty}</span>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

// Search functionality
document.getElementById('gameSearch').addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase().trim();
    if (searchTerm.length < 2) {
        if (document.querySelector('.back-button')) { // only go back if not on category screen
             displayCategories();
        }
        return;
    }
    
    const filteredGames = allGames.filter(game => 
        game.name.toLowerCase().includes(searchTerm) || 
        game.description.toLowerCase().includes(searchTerm)
    );
    
    displayGames(filteredGames, `Search Results for "${searchTerm}"`);
});

// Load data on page load
loadGamesData();