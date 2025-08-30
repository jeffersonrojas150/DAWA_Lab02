const http = require("http");
const repo = require("./repository/studentsRepository");

const PORT = 4000;

const server = http.createServer((req, res) => {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    const { method, url } = req;
    if (url === "/students" && method === "GET") {
        res.statusCode = 200;
        res.end(JSON.stringify(repo.getAll()));
    } else if (url.startsWith("/students/") && method === "GET") {
        const id = parseInt(url.split("/")[2]);
        const student = repo.getById(id);
        if (student) {
            res.statusCode = 200;
            res.end(JSON.stringify(student));
        } else {
            res.statusCode = 404;
            res.end(JSON.stringify({ error: "Estudiante no encontrado" }));
        }
    }

    else if (url === "/students" && method === "POST") {
        let body = "";
        req.on("data", (chunk) => (body += chunk));
        req.on("end", () => {
            const studentData = JSON.parse(body);

            if (!studentData.name || !studentData.email || !studentData.course || !studentData.phone) {
                res.statusCode = 400; // 400 Bad Request
                return res.end(JSON.stringify({ error: "Nombre, email, carrera y celular son campos requeridos." }));
            }

            const newStudent = repo.create(studentData);
            res.statusCode = 201;
            res.end(JSON.stringify(newStudent));
        });
    }

    else if (url.startsWith("/students/") && method === "PUT") {
        const id = parseInt(url.split("/")[2]);
        let body = "";
        req.on("data", chunk => (body += chunk));
        req.on("end", () => {
            const updated = repo.update(id, JSON.parse(body));
            if (updated) {
                res.statusCode = 200;
                res.end(JSON.stringify(updated));
            } else {
                res.statusCode = 404;
                res.end(JSON.stringify({ error: "Estudiante no encontrado" }));
            }
        });
    }

    else if (url.startsWith("/students/") && method === "DELETE") {
        const id = parseInt(url.split("/")[2]);
        const deleted = repo.remove(id);
        if (deleted) {
            res.statusCode = 200;
            res.end(JSON.stringify(deleted));
        } else {
            res.statusCode = 404;
            res.end(JSON.stringify({ error: "Estudiante no encontrado" }));
        }
    }


    else if (url === "/ListByStatus" && method === "POST") {
        let body = "";
        req.on("data", (chunk) => (body += chunk));
        req.on("end", () => {
            const { status } = JSON.parse(body);
            if (!status) {
                res.statusCode = 400;
                return res.end(JSON.stringify({ error: "El campo 'status' es requerido." }));
            }
            const filteredStudents = repo.listByStatus(status);
            res.statusCode = 200;
            res.end(JSON.stringify(filteredStudents));
        });
    }

    else if (url === "/ListByGrade" && method === "POST") {
        let body = "";
        req.on("data", (chunk) => (body += chunk));
        req.on("end", () => {
            const { gpa } = JSON.parse(body);
            if (gpa === undefined) {
                res.statusCode = 400;
                return res.end(JSON.stringify({ error: "El campo 'gpa' es requerido." }));
            }
            const filteredStudents = repo.listByGrade(parseFloat(gpa));
            res.statusCode = 200;
            res.end(JSON.stringify(filteredStudents));
        });
    }

    else {
        res.statusCode = 404;
        res.end(JSON.stringify({ error: "Ruta no encontrada" }));
    }
});

server.listen(PORT, () => {
    console.log(`Servidor API corriendo en http://localhost:${PORT}`);
});