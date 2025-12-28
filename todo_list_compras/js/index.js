document.addEventListener('DOMContentLoaded', () => {
	const form = document.getElementById('todo-form');
	const input = document.getElementById('product-input');
	const list = document.getElementById('todo-list');
	const addBtn = document.getElementById('add-btn');
	const cancelBtn = document.getElementById('cancel-edit-btn');

	let todos = JSON.parse(localStorage.getItem('todos') || '[]');
	// Normalize old format (strings) into objects { text, done }
	todos = todos.map(item => typeof item === 'string' ? { text: item, done: false } : (item && typeof item === 'object' ? { text: item.text || '', done: !!item.done } : { text: String(item), done: false }));

	let editIndex = null;

	function save() {
		localStorage.setItem('todos', JSON.stringify(todos));
	}

	function escapeHtml(str) {
		return String(str)
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;')
			.replace(/'/g, '&#39;');
	}

	// Toast container
	const toastContainer = document.createElement('div');
	toastContainer.id = 'toast-container';
	document.body.appendChild(toastContainer);

	function showToast(message) {
		const t = document.createElement('div');
		t.className = 'toast';
		t.textContent = message;
		toastContainer.appendChild(t);
		setTimeout(() => t.classList.add('visible'), 20);
		setTimeout(() => {
			t.classList.remove('visible');
			setTimeout(() => t.remove(), 300);
		}, 2200);
	}

	function render() {
		list.innerHTML = '';
		todos.forEach((item, idx) => {
			const li = document.createElement('li');
			li.className = 'todo-item';

			const checkbox = document.createElement('input');
			checkbox.type = 'checkbox';
			checkbox.className = 'toggle';
			checkbox.dataset.index = idx;
			if (item.done) checkbox.checked = true;

			const span = document.createElement('span');
			span.className = 'todo-text' + (item.done ? ' completed' : '');
			span.innerHTML = escapeHtml(item.text);

			const actions = document.createElement('div');
			actions.className = 'todo-actions';

			const editBtn = document.createElement('button');
			editBtn.className = 'edit';
			editBtn.dataset.index = idx;
			editBtn.textContent = 'Editar';

			const delBtn = document.createElement('button');
			delBtn.className = 'delete';
			delBtn.dataset.index = idx;
			delBtn.textContent = 'Excluir';

			actions.appendChild(editBtn);
			actions.appendChild(delBtn);

			li.appendChild(checkbox);
			li.appendChild(span);
			li.appendChild(actions);
			list.appendChild(li);
		});
	}

	form.addEventListener('submit', (e) => {
		e.preventDefault();
		const value = input.value.trim();
		if (!value) return;

		if (editIndex === null) {
			todos.push({ text: value, done: false });
			save();
			render();
			showToast('Produto inserido');
		} else {
			todos[editIndex].text = value;
			save();
			render();
			showToast('Produto atualizado');
			editIndex = null;
			addBtn.textContent = 'Adicionar';
			cancelBtn.classList.add('hidden');
		}

		input.value = '';
	});

	list.addEventListener('click', (e) => {
		const target = e.target;
		if (target.matches('button.edit')) {
			const idx = Number(target.dataset.index);
			editIndex = idx;
			input.value = todos[idx].text;
			addBtn.textContent = 'Atualizar';
			cancelBtn.classList.remove('hidden');
			input.focus();
		}

		if (target.matches('button.delete')) {
			const idx = Number(target.dataset.index);
			const removed = todos.splice(idx, 1);
			if (editIndex !== null && editIndex === idx) {
				editIndex = null;
				addBtn.textContent = 'Adicionar';
				cancelBtn.classList.add('hidden');
				input.value = '';
			}
			save();
			render();
			showToast('Produto excluído');
		}
	});

	// checkbox toggle
	list.addEventListener('change', (e) => {
		const target = e.target;
		if (target.matches('input.toggle')) {
			const idx = Number(target.dataset.index);
			const checked = !!target.checked;
			todos[idx].done = checked;
			save();
			render();
			if (checked) showToast('Produto está comprado');
			else showToast('Produto no carrinho de compras');
		}
	});

	cancelBtn.addEventListener('click', () => {
		editIndex = null;
		addBtn.textContent = 'Adicionar';
		cancelBtn.classList.add('hidden');
		input.value = '';
		input.focus();
	});

	render();
});


