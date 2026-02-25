// Simple Express server setup to serve for local testing/dev API server
const compression = require('compression');
const helmet = require('helmet');
const express = require('express');
const { GoogleSpreadsheet } = require('google-spreadsheet');
const { JWT } = require('google-auth-library');
const cors = require('cors');


//loading env data
if (process.env.NODE_ENV !== 'production') {
    require('dotenv').config()
}

//excatig env data on server side
const { SHEET_ID, CLIENT_EMAIL, PRIVATE_KEY } = process.env;
// console.log({SHEET_ID,CLIENT_EMAIL,PRIAVTE_KEY});

const app = express();
app.use(helmet());
app.use(compression());
app.use(function (req, res, next) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    next();
});

app.use(express.json())
app.use(express.urlencoded({
    extended: true
}))


const HOST = process.env.HOST || 'localhost';
const PORT = process.env.PORT || 3002;
const DIST_DIR = './dist';

app.use(express.static(DIST_DIR));
//google sheet
async function accessSpreadsheet(data) {
    try {
        const serviceAccountAuth = new JWT({
            email: CLIENT_EMAIL,
            key: PRIVATE_KEY.replace(/\\n/gm, '\n'),
            scopes: ['https://www.googleapis.com/auth/spreadsheets'],
        });

        const doc = new GoogleSpreadsheet(SHEET_ID, serviceAccountAuth);

        await doc.loadInfo();
        console.log('Spreadsheet Title:', doc.title);
        // return doc.title

        //create a sheet and set header row
        const sheet = await doc.sheetsByIndex[0]
        //append row
        return await sheet.addRow(data)

    } catch (error) {
        console.error(error);
    }
}


app.get('/api/v1/endpoint', (req, res) => {
    res.json({ message: 'api is running ', success: true });
});

app.get('/api/v1/sheetname', async (req, res) => {
    const sheetname = await accessSpreadsheet()
    res.json({ sheetname, success: true });
});

app.post('/api/v1/submit', async(req, res)=>{
    console.log(req.body);
    await accessSpreadsheet(req.body)
    res.json({ msg:'Data Recieved successfully', success: true });
})
app.listen(PORT, () =>
    console.log(
        `✅  API is running on: http://${HOST}:${PORT}`
    )
);
