const express = require('express');
const path = require('path');
const hbs = require('express-handlebars'); // 최신 버전(v6 이상) 불러오기 방식

const app = express();
const port = process.env.PORT || 8080;

// 1. Handlebars 엔진 설정
app.engine('hbs', hbs({
    extname: '.hbs',
    defaultLayout: 'main', // 'defaultLayouts' -> 'defaultLayout' (단수형 오타 수정)
}));
app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'views'));

// 2. 정적 파일(CSS, JS 등) 디렉터리 연결
app.use(express.static(path.join(__dirname, 'public')));

// 3. 라우팅
app.get('/', (req, res) => {
    res.render('code', {
        title: 'code'
    });
});

app.get('/downloads', (req, res) => {
    res.render('downloads', {
        title: 'downloads'
    });
});

app.get('/abouts', (req, res) => {
    res.render('about', {
        title: 'abouts'
    });
});

// 4. 404 에러 처리 (빈 문자열 '' 대신 경로 생략)
app.use((req, res) => {
    res.status(404).send('<h1>404 - Not Found</h1>');
});

// 5. 500 에러 처리
app.use((err, req, res, next) => {
    console.error(err); // 서버 콘솔에서 에러 원인을 보기 위해 추가 권장
    res.status(500).send('<h1>500 - Server Err</h1>');
});

app.listen(port, () => {
    console.log(`server started on port ${port}`);
});
