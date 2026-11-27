
/*************************************************
 * TÆ STUDIO — DESIGN TRACK BACKEND
 * Google Apps Script + Google Sheets
 *************************************************/

const CONFIG = {
  SHEET_ID: '', // ใส่ Spreadsheet ID หรือเว้นว่างให้สร้างใหม่
  ADMIN_PASSWORD: 'tae-admin-2026', // เปลี่ยนรหัสผ่านตรงนี้
  SHEETS: ['Clients', 'Projects', 'Feedback', 'Files']
};

function doGet(e) {
  const action = e?.parameter?.action || 'init';
  const result = handleAction(action, e?.parameter || {});
  return json(result);
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    return json(handleAction(body.action, body));
  } catch (err) {
    return json({ success:false, error:err.message });
  }
}

function json(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function getDB() {
  let id = CONFIG.SHEET_ID;

  if (!id) {
    const props = PropertiesService.getScriptProperties();
    id = props.getProperty('DB_ID');

    if (!id) {
      const ss = SpreadsheetApp.create('TAE STUDIO DESIGN TRACK DATABASE');
      id = ss.getId();
      props.setProperty('DB_ID', id);
    }
  }

  const ss = SpreadsheetApp.openById(id);

  CONFIG.SHEETS.forEach(name => {
    let sh = ss.getSheetByName(name);

    if (!sh) sh = ss.insertSheet(name);

    if (sh.getLastRow() === 0) {
      const headers = {
        Clients: ['id','name','email','phone','createdAt'],
        Projects: [
          'id','clientId','clientName','title','description',
          'category','status','progress','price','deadline',
          'createdAt','updatedAt','previewUrl','finalUrl'
        ],
        Feedback: ['id','projectId','clientId','message','createdAt'],
        Files: ['id','projectId','name','url','type','createdAt']
      };

      sh.appendRow(headers[name]);
    }
  });

  return ss;
}

function getRows(sheetName) {
  const sh = getDB().getSheetByName(sheetName);
  const values = sh.getDataRange().getValues();

  if (values.length < 2) return [];

  const headers = values[0];

  return values.slice(1)
    .filter(row => row[0] !== '')
    .map(row => {
      const obj = {};
      headers.forEach((h,i) => obj[h] = row[i]);
      return obj;
    });
}

function addRow(sheetName, obj) {
  const sh = getDB().getSheetByName(sheetName);
  const headers = sh.getRange(1,1,1,sh.getLastColumn()).getValues()[0];
  sh.appendRow(headers.map(h => obj[h] ?? ''));
}

function updateRow(sheetName, id, obj) {
  const sh = getDB().getSheetByName(sheetName);
  const data = sh.getDataRange().getValues();
  const headers = data[0];

  for (let r = 1; r < data.length; r++) {
    if (String(data[r][0]) === String(id)) {
      headers.forEach((h,c) => {
        if (obj[h] !== undefined) {
          sh.getRange(r+1,c+1).setValue(obj[h]);
        }
      });
      return true;
    }
  }

  return false;
}

function removeRow(sheetName,id) {
  const sh = getDB().getSheetByName(sheetName);
  const data = sh.getDataRange().getValues();

  for(let r=1;r<data.length;r++) {
    if(String(data[r][0])===String(id)) {
      sh.deleteRow(r+1);
      return true;
    }
  }
  return false;
}

function uid(prefix) {
  return prefix + '_' + Utilities.getUuid().slice(0,8);
}

function now() {
  return new Date().toISOString();
}

function handleAction(action, data) {
  const clients = getRows('Clients');
  const projects = getRows('Projects');
  const feedback = getRows('Feedback');
  const files = getRows('Files');

  switch(action) {

    case 'init':
      return {
        success:true,
        clients,
        projects,
        feedback,
        files
      };

    case 'adminLogin':
      return {
        success: data.password === CONFIG.ADMIN_PASSWORD,
        role: data.password === CONFIG.ADMIN_PASSWORD ? 'admin' : null
      };

    case 'clientLogin': {
      const email = String(data.email || '').trim().toLowerCase();
      const client = clients.find(c =>
        String(c.email).trim().toLowerCase() === email
      );

      return client
        ? {success:true,client}
        : {success:false,error:'ไม่พบข้อมูลลูกค้า'};
    }

    case 'addClient': {
      const client = {
        id:uid('CL'),
        name:data.name || '',
        email:data.email || '',
        phone:data.phone || '',
        createdAt:now()
      };

      addRow('Clients',client);
      return {success:true,client};
    }

    case 'updateClient':
      updateRow('Clients',data.id,data);
      return {success:true};

    case 'deleteClient':
      removeRow('Clients',data.id);
      return {success:true};

    case 'addProject': {
      const client = clients.find(c => c.id === data.clientId);

      const project = {
        id:uid('PR'),
        clientId:data.clientId || '',
        clientName:client ? client.name : '',
        title:data.title || '',
        description:data.description || '',
        category:data.category || '',
        status:data.status || 'brief',
        progress:Number(data.progress || 0),
        price:data.price || '',
        deadline:data.deadline || '',
        createdAt:now(),
        updatedAt:now(),
        previewUrl:'',
        finalUrl:''
      };

      addRow('Projects',project);
      return {success:true,project};
    }

    case 'updateProject': {
      data.updatedAt = now();
      updateRow('Projects',data.id,data);
      return {success:true};
    }

    case 'deleteProject':
      removeRow('Projects',data.id);
      return {success:true};

    case 'addFeedback': {
      const item = {
        id:uid('FB'),
        projectId:data.projectId || '',
        clientId:data.clientId || '',
        message:data.message || '',
        createdAt:now()
      };

      addRow('Feedback',item);
      return {success:true,feedback:item};
    }

    case 'addFile': {
      const item = {
        id:uid('FL'),
        projectId:data.projectId || '',
        name:data.name || '',
        url:data.url || '',
        type:data.type || '',
        createdAt:now()
      };

      addRow('Files',item);
      return {success:true,file:item};
    }

    case 'deleteFile':
      removeRow('Files',data.id);
      return {success:true};

    default:
      return {success:false,error:'Unknown action: '+action};
  }
}
