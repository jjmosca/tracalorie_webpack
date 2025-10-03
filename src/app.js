import '@fortawesome/fontawesome-free/js/all';
import { Modal, Collapse } from 'bootstrap';
import CalorieTracker from './Tracker';
import { Meal, Workout } from './Item'
import './css/bootstrap.css';
import './css/style.css';

class App {
    constructor() {
        this._tracker = new CalorieTracker();
        this._addEventListeners();
        this._tracker.loadItems();
    }

    _newItem(type, evt) {
        evt.preventDefault();
        let itemObj;
        const typeLc = type.toLowerCase();

        const name = document.getElementById(`${typeLc}-name`);
        const calories = document.getElementById(`${typeLc}-calories`);

        if (typeLc === 'meal') {
            itemObj = new Meal(name.value, +calories.value);
            this._tracker.addMeal(itemObj);
        } else if (typeLc === 'workout') {
            itemObj = new Workout(name.value, +calories.value);
            this._tracker.addWorkout(itemObj);
        }

        name.value = '';
        calories.value = '';
        this._collapseForm(typeLc);
    }

    _removeItem(type, evt) {
        const typeLc = type.toLowerCase();

        if (evt.target.classList.contains('delete') || evt.target.classList.contains('fa-xmark')) {
            const id = evt.target.closest('.card').getAttribute('data-id');

            if (typeLc === 'meal') {
                this._tracker.removeMeal(id);
            } else if (typeLc === 'workout') {
                this._tracker.removeWorkout(id);
            }

            evt.target.closest('.card').remove();
        }
    }

    _filterItems(type, evt) {
        const text = evt.target.value.toLowerCase();
        const items = document.querySelectorAll(`#${type}-items .card`);

        items.forEach(item => {
            const name = item.firstElementChild.firstElementChild.textContent;

            if (name.toLowerCase().indexOf(text) !== -1) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        })
    }

    _reset() {
        if (confirm('Are you sure you want to reset everything?')) {
            document.getElementById('meal-items').innerHTML = "";
            document.getElementById('workout-items').innerHTML = "";
            document.getElementById('filter-meals').innerHTML = "";
            document.getElementById('filter-workouts').innerHTML = "";
            Storage.clearAll();
            this._tracker.resetDay();
        }
    }

    _setLimit(evt) {
        evt.preventDefault();
        let limit = document.getElementById('limit');

        if (limit.value === '') {
          alert('Please add a limit');
          return;
        }

        this._tracker.setLimit(+limit.value);
        limit.value = '';

        const modalEl = document.getElementById('limit-modal');
        const modal = Modal.getInstance(modalEl);
        modal.hide();
    }

    _collapseForm(item) {
        const collapseEl = document.getElementById(`collapse-${item}`);
        const bsCollase = new Collapse(collapseEl, {
            toggle: true
        })
    }

    _addEventListeners() {
        document.getElementById('meal-form')
            .addEventListener('submit', this._newItem.bind(this, 'meal'));

        document.getElementById('workout-form')
            .addEventListener('submit', this._newItem.bind(this, 'workout'));

        document.getElementById('meal-items')
            .addEventListener('click', this._removeItem.bind(this, 'meal'));

        document.getElementById('workout-items')
            .addEventListener('click', this._removeItem.bind(this, 'workout'));

        document.getElementById('filter-meals')
            .addEventListener('keyup', this._filterItems.bind(this, 'meal'));

        document.getElementById('filter-workouts')
            .addEventListener('keyup', this._filterItems.bind(this, 'workout'));

        document.getElementById('reset')
            .addEventListener('click', this._reset.bind(this));

        document.getElementById('limit-form')
            .addEventListener('submit', this._setLimit.bind(this));
    }
}

const app = new App();