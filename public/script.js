// Глобальные переменные
let currentSortColumn = 5;
let currentSortOrder = 'DESC';

// Загрузка данных с сервера
async function zagruzitDannie() {
  console.log('🔄 Загрузка данных...');
  
  try {
    const filters = {
      lastName: document.getElementById('filterLastName')?.value || '',
      mathMin: document.getElementById('filterMath')?.value || '',
      funcMin: document.getElementById('filterFunctional')?.value || '',
      achievementsMin: document.getElementById('filterAchievements')?.value || '',
      sortBy: currentSortColumn,
      order: currentSortOrder
    };

    // Формируем URL с параметрами
    const params = new URLSearchParams(filters).toString();
    const url = `/api/konkurs?${params}`;
    console.log('📤 Отправляю запрос:', url);
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    console.log('📥 Получены данные:', result);

    if (result.success) {
      pokazatSpisok(result.data);
      console.log(`✅ Загружено ${result.count} записей`);
    } else {
      alert('Ошибка при загрузке данных: ' + result.error);
    }
  } catch (error) {
    console.error('❌ Ошибка загрузки:', error);
    alert('Не удалось подключиться к серверу. Проверьте, запущен ли сервер.');
  }
}

// Показать список в таблице
function pokazatSpisok(data) {
  const tbody = document.getElementById('telo-tablici');
  
  if (!data || data.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="no-data" style="text-align: center; padding: 40px;">
          <i class="fas fa-database" style="font-size: 50px; margin-bottom: 20px; display: block; color: #95a5a6;"></i>
          <div style="font-size: 18px; color: #7f8c8d;">📭 Не найдено записей по заданным фильтрам</div>
          <div style="font-size: 14px; color: #95a5a6; margin-top: 10px;">Попробуйте изменить параметры поиска</div>
        </td>
      </tr>
    `;
    return;
  }

  let html = '';
  data.forEach((item, index) => {
    // Определяем класс для подсветки строки
    // Первые 30 записей - зеленый, остальные - красный
    const rowClass = index < 30 ? 'row-success' : 'row-danger';
    
    html += `
      <tr class="${rowClass}">
        <td>${index + 1}</td>
        <td><i class="fas fa-user-circle" style="color: #3498db; margin-right: 8px;"></i>${item.familia || '—'}</td>
        <td>${item.matematika || '—'}</td>
        <td>${item.funkcionalnaya_gramotnost || '—'}</td>
        <td>${item.individualnie_dostizheniya || '—'}</td>
        <td><strong style="color: #27ae60;">${item.itogoviy_ball || '—'}</strong></td>
      </tr>
    `;
  });

  tbody.innerHTML = html;
  
  // Добавляем информационное сообщение о количестве записей
  const sortHint = document.querySelector('.sort-hint');
  if (sortHint) {
    // Проверяем, есть ли уже блок с информацией
    let infoBadge = sortHint.querySelector('.records-info-badge');
    if (!infoBadge) {
      infoBadge = document.createElement('span');
      infoBadge.className = 'records-info-badge';
      sortHint.appendChild(infoBadge);
    }
    
    const passedCount = Math.min(data.length, 30);
    const failedCount = data.length > 30 ? data.length - 30 : 0;
    
    infoBadge.innerHTML = `
      <span style="background: #e3f2e9; color: #00a86b; padding: 4px 12px; border-radius: 100px; margin-left: 10px;">
        <i class="fas fa-check-circle"></i> Проходные: ${passedCount}
      </span>
      <span style="background: #fbe9eb; color: #dc3545; padding: 4px 12px; border-radius: 100px; margin-left: 10px;">
        <i class="fas fa-exclamation-circle"></i> Непроходные: ${failedCount}
      </span>
      <span style="background: #e2e8f0; color: #475569; padding: 4px 12px; border-radius: 100px; margin-left: 10px;">
        <i class="fas fa-users"></i> Всего: ${data.length}
      </span>
    `;
  }
}

// Очистить фильтры
function ochistitFiltri() {
  document.getElementById('filterLastName').value = '';
  document.getElementById('filterMath').value = '';
  document.getElementById('filterFunctional').value = '';
  document.getElementById('filterAchievements').value = '';
  currentSortColumn = 5;
  currentSortOrder = 'DESC';
  zagruzitDannie();
}

// Сортировка по столбцу
function sortirovat(columnIndex) {
  if (currentSortColumn === columnIndex) {
    currentSortOrder = currentSortOrder === 'ASC' ? 'DESC' : 'ASC';
  } else {
    currentSortColumn = columnIndex;
    currentSortOrder = 'DESC';
  }
  
  console.log(`🔽 Сортировка по столбцу ${columnIndex}, порядок: ${currentSortOrder}`);
  zagruzitDannie();
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
  console.log('🌐 Страница загружена');
  
  // Навигация по вкладкам
  const menuPunkts = document.querySelectorAll('.sidebar-menu li');
  
  for (let i = 0; i < menuPunkts.length; i++) {
    menuPunkts[i].addEventListener('click', function() {
      for (let j = 0; j < menuPunkts.length; j++) {
        menuPunkts[j].classList.remove('active');
      }
      this.classList.add('active');
      
      const idStranici = this.getAttribute('data-page');
      const stranici = document.querySelectorAll('.page');
      
      for (let k = 0; k < stranici.length; k++) {
        stranici[k].classList.remove('active');
      }
      
      document.getElementById(idStranici).classList.add('active');
      
      // Загружаем данные при переходе на вкладку списков
      if (idStranici === 'lists') {
        console.log('📋 Открыта вкладка "Конкурсные списки"');
        setTimeout(zagruzitDannie, 100);
      }
    });
  }
  
  // Автоматически загружаем данные, если страница уже открыта
  const activePage = document.querySelector('.page.active');
  if (activePage && activePage.id === 'lists') {
    console.log('📋 Страница "Конкурсные списки" активна');
    zagruzitDannie();
  }
  
  // Кнопки
  const showBtn = document.getElementById('showBtn');
  const clearBtn = document.getElementById('clearBtn');
  
  if (showBtn) {
    showBtn.addEventListener('click', zagruzitDannie);
  }
  
  if (clearBtn) {
    clearBtn.addEventListener('click', ochistitFiltri);
  }
});