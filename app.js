// Global data stores
let bomData = [];
let weldlogData = [];
let manufacturingData = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    // Tab switching
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            switchTab(e.target.dataset.tab);
        });
    });

    // PDF Upload
    const uploadArea = document.getElementById('uploadArea');
    const pdfInput = document.getElementById('pdfInput');

    uploadArea.addEventListener('click', () => pdfInput.click());
    
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = '#1e3c72';
        uploadArea.style.background = '#e0e7ff';
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.style.borderColor = '#2a5ccc';
        uploadArea.style.background = 'var(--light)';
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handlePDFUpload(files[0]);
        }
    });

    pdfInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handlePDFUpload(e.target.files[0]);
        }
    });

    // Set today's date
    document.getElementById('weldDate').valueAsDate = new Date();
    document.getElementById('processDate').valueAsDate = new Date();

    // Load data from localStorage
    loadFromStorage();
}

function switchTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });

    // Remove active class from all buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // Show selected tab
    document.getElementById(tabName).classList.add('active');

    // Add active class to button
    event.target.classList.add('active');

    // Refresh tables
    if (tabName === 'weldlog') {
        renderWeldlogTable();
    } else if (tabName === 'bom') {
        renderBOMTable();
    } else if (tabName === 'manufacturing') {
        renderManufacturingTable();
    }
}

// PDF Upload Handler
async function handlePDFUpload(file) {
    const fileReader = new FileReader();
    fileReader.onload = async (e) => {
        const pdf = await pdfjsLib.getDocument(e.target.result).promise;
        
        // Display first page
        const page = await pdf.getPage(1);
        const canvas = document.getElementById('pdfCanvas');
        const context = canvas.getContext('2d');
        const viewport = page.getViewport({ scale: 1.5 });
        
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        
        await page.render({ canvasContext: context, viewport: viewport }).promise;
        
        document.getElementById('pdfPreview').style.display = 'block';
        document.getElementById('uploadArea').style.opacity = '0.5';

        // Extract text from PDF
        let fullText = '';
        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            fullText += textContent.items.map(item => item.str).join(' ');
        }

        // Store for processing
        window.pdfText = fullText;
    };
    fileReader.readAsArrayBuffer(file);
}

// Process PDF data
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('processBtn')) {
        document.getElementById('processBtn').addEventListener('click', processPDFData);
    }
});

function processPDFData() {
    const text = window.pdfText || '';
    
    // Extract BOM data
    extractBOMData(text);
    
    alert('✅ PDF verisi başarıyla çıkarıldı!\n\nBOM Listesi: ' + bomData.length + ' ürün');
    switchTab('bom');
    renderBOMTable();
}

function extractBOMData(text) {
    // Sample extraction - adapt regex patterns to your PDF format
    bomData = [
        {
            pt: 1,
            description: 'Pipe EN 10217-3 BE S.A.W.',
            pnum: 34781,
            bore: 900,
            thk: 11.0,
            rating: 'P355NL2',
            qty: '95.8M',
            weight: 23463.76
        },
        {
            pt: 2,
            description: 'Weldolet MSS SP-97 / Manuf.s STD BWxBW',
            pnum: 42244,
            bore: '900 x 100',
            thk: 11.0,
            rating: 'P355NL2',
            qty: 1,
            weight: 47.30
        },
        {
            pt: 3,
            description: 'Weldolet MSS SP-97 / Manuf.s STD BWxBW',
            pnum: 34825,
            bore: '900 x 50',
            thk: 11.0,
            rating: 'P355NL2',
            qty: 2,
            weight: 17.38
        },
        {
            pt: 4,
            description: 'Elbow 90D Model 3D EN 10253-2 BW',
            pnum: 34789,
            bore: 900,
            thk: 11.0,
            rating: 'P355NL2',
            qty: 2,
            weight: 1113.86
        }
    ];

    saveToStorage();
}

// Weldlog Functions
function addWeldLog() {
    const weldLog = {
        id: document.getElementById('weldId').value,
        date: document.getElementById('weldDate').value,
        welder: document.getElementById('welder').value,
        bore: document.getElementById('bore').value,
        thickness: document.getElementById('thickness').value,
        rating: document.getElementById('rating').value,
        method: document.getElementById('weldMethod').value,
        status: document.getElementById('weldStatus').value,
        notes: document.getElementById('weldNotes').value,
        timestamp: new Date().toISOString()
    };

    if (!weldLog.id || !weldLog.welder) {
        alert('❌ Lütfen Weld ID ve Welder bilgisini girin!');
        return;
    }

    weldlogData.push(weldLog);
    saveToStorage();
    clearWeldForm();
    renderWeldlogTable();
    
    alert('✅ Weldlog kaydı eklendi!');
}

function clearWeldForm() {
    document.getElementById('weldId').value = '';
    document.getElementById('welder').value = '';
    document.getElementById('bore').value = '';
    document.getElementById('thickness').value = '';
    document.getElementById('rating').value = '';
    document.getElementById('weldNotes').value = '';
    document.getElementById('weldDate').valueAsDate = new Date();
    document.getElementById('weldStatus').value = 'Başlangıç';
}

function renderWeldlogTable() {
    const tbody = document.getElementById('weldlogBody');
    tbody.innerHTML = '';

    weldlogData.forEach((log, index) => {
        const row = document.createElement('tr');
        const statusClass = log.status === 'Onaylandı' ? 'completed' : 
                           log.status === 'Tamamlandı' ? 'inprogress' :
                           log.status === 'İnceleme Gerekli' ? 'pending' : 'failed';
        
        row.innerHTML = `
            <td>${log.id}</td>
            <td>${log.date}</td>
            <td>${log.welder}</td>
            <td>${log.bore}</td>
            <td>${log.thickness}</td>
            <td>${log.method}</td>
            <td><span class="status ${statusClass}">${log.status}</span></td>
            <td><button class="btn-danger" onclick="deleteWeldLog(${index})">Sil</button></td>
        `;
        tbody.appendChild(row);
    });
}

function deleteWeldLog(index) {
    if (confirm('Bu weldlog kaydını silmek istediğinizden emin misiniz?')) {
        weldlogData.splice(index, 1);
        saveToStorage();
        renderWeldlogTable();
    }
}

// BOM Functions
function renderBOMTable() {
    const tbody = document.getElementById('bomBody');
    tbody.innerHTML = '';

    bomData.forEach((item, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.pt}</td>
            <td>${item.description}</td>
            <td>${item.pnum}</td>
            <td>${item.bore}</td>
            <td>${item.thk}</td>
            <td>${item.rating}</td>
            <td>${item.qty}</td>
            <td>${item.weight}</td>
            <td><button class="btn-danger" onclick="deleteBOM(${index})">Sil</button></td>
        `;
        tbody.appendChild(row);
    });
}

function deleteBOM(index) {
    if (confirm('Bu ürünü silmek istediğinizden emin misiniz?')) {
        bomData.splice(index, 1);
        saveToStorage();
        renderBOMTable();
    }
}

// Manufacturing Functions
function addManufacturingLog() {
    const mfgLog = {
        processName: document.getElementById('processName').value,
        date: document.getElementById('processDate').value,
        responsible: document.getElementById('responsible').value,
        status: document.getElementById('processStatus').value,
        description: document.getElementById('processDescription').value,
        timestamp: new Date().toISOString()
    };

    if (!mfgLog.processName || !mfgLog.responsible) {
        alert('❌ Lütfen İşlem Adı ve Sorumlu Kişi bilgisini girin!');
        return;
    }

    manufacturingData.push(mfgLog);
    saveToStorage();
    clearManufacturingForm();
    renderManufacturingTable();
    
    alert('✅ İmalat logu kaydı eklendi!');
}

function clearManufacturingForm() {
    document.getElementById('processName').value = '';
    document.getElementById('responsible').value = '';
    document.getElementById('processDescription').value = '';
    document.getElementById('processDate').valueAsDate = new Date();
    document.getElementById('processStatus').value = 'Planlandı';
}

function renderManufacturingTable() {
    const tbody = document.getElementById('manufacturingBody');
    tbody.innerHTML = '';

    manufacturingData.forEach((log, index) => {
        const row = document.createElement('tr');
        const statusClass = log.status === 'Tamamlandı' ? 'completed' : 
                           log.status === 'Devam Ediyor' ? 'inprogress' :
                           log.status === 'İnceleme Bekliyor' ? 'pending' : 'failed';
        
        row.innerHTML = `
            <td>${log.processName}</td>
            <td>${log.date}</td>
            <td>${log.responsible}</td>
            <td><span class="status ${statusClass}">${log.status}</span></td>
            <td>${log.description.substring(0, 50)}...</td>
            <td><button class="btn-danger" onclick="deleteManufacturingLog(${index})">Sil</button></td>
        `;
        tbody.appendChild(row);
    });
}

function deleteManufacturingLog(index) {
    if (confirm('Bu işlem kaydını silmek istediğinizden emin misiniz?')) {
        manufacturingData.splice(index, 1);
        saveToStorage();
        renderManufacturingTable();
    }
}

// Export Functions
function exportBOMToExcel() {
    const ws = XLSX.utils.json_to_sheet(bomData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'BOM');
    XLSX.writeFile(wb, 'BOM-Listesi.xlsx');
    showExportStatus('✅ BOM Listesi başarıyla export edildi!');
}

function exportWeldlogToExcel() {
    const ws = XLSX.utils.json_to_sheet(weldlogData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Weldlog');
    XLSX.writeFile(wb, 'Weldlog-Kayitlari.xlsx');
    showExportStatus('✅ Weldlog verileri başarıyla export edildi!');
}

function exportManufacturingToExcel() {
    const ws = XLSX.utils.json_to_sheet(manufacturingData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Manufacturing');
    XLSX.writeFile(wb, 'Imalat-Logu.xlsx');
    showExportStatus('✅ İmalat logu başarıyla export edildi!');
}

function exportAllToExcel() {
    const wb = XLSX.utils.book_new();
    
    if (bomData.length > 0) {
        const wsBOM = XLSX.utils.json_to_sheet(bomData);
        XLSX.utils.book_append_sheet(wb, wsBOM, 'BOM');
    }
    
    if (weldlogData.length > 0) {
        const wsWeld = XLSX.utils.json_to_sheet(weldlogData);
        XLSX.utils.book_append_sheet(wb, wsWeld, 'Weldlog');
    }
    
    if (manufacturingData.length > 0) {
        const wsMfg = XLSX.utils.json_to_sheet(manufacturingData);
        XLSX.utils.book_append_sheet(wb, wsMfg, 'Manufacturing');
    }
    
    XLSX.writeFile(wb, 'Tam-Raporlar-' + new Date().toISOString().split('T')[0] + '.xlsx');
    showExportStatus('✅ Tüm veriler başarıyla export edildi!');
}

function showExportStatus(message) {
    const statusDiv = document.getElementById('exportStatus');
    statusDiv.innerHTML = `<div style="background: #d1fae5; color: #065f46; padding: 15px; border-radius: 8px; border-left: 4px solid #10b981;">${message}</div>`;
    setTimeout(() => {
        statusDiv.innerHTML = '';
    }, 5000);
}

// LocalStorage Functions
function saveToStorage() {
    localStorage.setItem('bomData', JSON.stringify(bomData));
    localStorage.setItem('weldlogData', JSON.stringify(weldlogData));
    localStorage.setItem('manufacturingData', JSON.stringify(manufacturingData));
}

function loadFromStorage() {
    bomData = JSON.parse(localStorage.getItem('bomData')) || [];
    weldlogData = JSON.parse(localStorage.getItem('weldlogData')) || [];
    manufacturingData = JSON.parse(localStorage.getItem('manufacturingData')) || [];
    
    renderBOMTable();
    renderWeldlogTable();
    renderManufacturingTable();
}