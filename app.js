// Espera a que todo el DOM esté cargado antes de ejecutar el código
document.addEventListener('DOMContentLoaded', () => {

    // URL de la API (json-server)
    const API_URL = "http://localhost:3001/productos";

    // Arreglo para almacenar productos en memoria
    let products = [];

    // Contador para asignar IDs únicos
    let id = 1;

    // Guarda el ID del producto que se está editando
    let editingProductId = null;

    // Referencias a elementos del DOM
    const save = document.getElementById('save');
    const uploadJson = document.getElementById('uploadJson');
    const table_products = document.getElementById('table_products');

    const text_name = document.getElementById('text_name');
    const text_price = document.getElementById('text_price');

    // Evento para guardar un producto
    save.addEventListener('click', function (e) {
        e.preventDefault(); // Evita recargar la página

        // Validación de campos vacíos
        if (text_name.value === "" || text_price.value === "") {
            Swal.fire("Error", "Completa todos los campos", "error");
            return;
        }

        // Objeto producto
        const product = {
            id: id++,
            name: text_name.value,
            price: parseFloat(text_price.value)
        };

        // Guarda el producto en el arreglo
        products.push(product);

        // Guarda en LocalStorage y renderiza la tabla
        saveToLocalStorage();
        renderTable();

        // Limpia los campos
        text_name.value = "";
        text_price.value = "";

        // Mensaje de confirmación
        Swal.fire("OK", "Producto guardado localmente", "success");
    });

    // Renderiza la tabla de productos
    function renderTable() {
        table_products.innerHTML = "";

        products.forEach(product => {
            table_products.innerHTML += `
                <tr>
                    <td>${product.id}</td>
                    <td>${product.name}</td>
                    <td>$${product.price}</td>
                    <td>
                        <button class="btn btn-warning btn-sm edit-btn" data-id="${product.id}">
                            Editar
                        </button>
                        <button class="btn btn-danger btn-sm delete-btn" data-id="${product.id}">
                            Eliminar
                        </button>
                    </td>
                </tr>
            `;
        });
    }

    // Maneja eventos de editar y eliminar desde la tabla
    table_products.addEventListener('click', function (e) {

        // Eliminar producto
        if (e.target.classList.contains('delete-btn')) {
            const productId = parseInt(e.target.dataset.id);

            // Filtra el producto eliminado
            products = products.filter(p => p.id !== productId);

            saveToLocalStorage();
            renderTable();
        }

        // Editar producto
        if (e.target.classList.contains('edit-btn')) {
            const productId = parseInt(e.target.dataset.id);
            const product = products.find(p => p.id === productId);

            // Carga los datos en el formulario
            text_name.value = product.name;
            text_price.value = product.price;

            editingProductId = productId;

            // Cambia el botón a modo edición
            save.innerText = "Actualizar";
            save.classList.remove('btn-success');
            save.classList.add('btn-warning');
        }
    });

    // Guarda los productos en LocalStorage
    function saveToLocalStorage() {
        localStorage.setItem('products', JSON.stringify(products));
    }

    // Carga los productos desde LocalStorage
    function loadFromLocalStorage() {
        const data = localStorage.getItem('products');

        if (data) {
            products = JSON.parse(data);

            // Ajusta el ID para evitar duplicados
            id = products.length
                ? products[products.length - 1].id + 1
                : 1;

            renderTable();
        }
    }

    // Envía todos los productos al JSON Server
    uploadJson.addEventListener('click', async () => {

        if (products.length === 0) {
            Swal.fire("Aviso", "No hay productos para subir", "info");
            return;
        }

        // Envía cada producto a la API
        for (const product of products) {
            await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: product.name,
                    price: product.price
                })
            });
        }

        Swal.fire("Éxito", "Productos subidos al JSON", "success");
    });

    // Carga inicial de datos al abrir la página
    loadFromLocalStorage();
});
