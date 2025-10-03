import Storage from './Storage';

class CalorieTracker {
    constructor() {
        this.resetDay();
    }

    addMeal(oMeal) {
        this._meals.push(oMeal);
        this._totalCalories += oMeal.calories;
        Storage.setTotalCalories(this._totalCalories);
        Storage.saveMeal(oMeal);
        this._displayNewItem('meal', oMeal);
        this._renderStats();
    }

    addWorkout(oWorkout) {
        this._workouts.push(oWorkout);
        this._totalCalories -= oWorkout.calories;
        Storage.setTotalCalories(this._totalCalories);
        Storage.saveWorkout(oWorkout);
        this._displayNewItem('workout', oWorkout);
        this._renderStats();
    }

    removeMeal(id) {
        const oMeal = this._getItem(this._meals, id);
        this._meals = this._removeItem(this._meals, id);
        Storage.removeMeal(this._meals);

        this._totalCalories -= oMeal.calories;
        Storage.setTotalCalories(this._totalCalories);

        this._renderStats();
    }

    removeWorkout(id) {
        const oWorkout = this._getItem(this._workouts, id);
        this._workouts = this._removeItem(this._workouts, id);
        Storage.removeWorkout(this._workouts);

        this._totalCalories += oWorkout.calories;
        Storage.setTotalCalories(this._totalCalories);

        this._renderStats();
    }

    resetDay() {
        this._calorieLimit = Storage.getCalorieLimit();
        this._totalCalories = Storage.getTotalCalories();
        this._meals = Storage.getMeals();
        this._workouts = Storage.getWorkouts();
        this._danger = false;
        this._renderStats();
    }

    setLimit(calorieLimit) {
        this._calorieLimit = calorieLimit;
        Storage.setCalorieLimit(calorieLimit)
        this._renderStats();
    }

    loadItems() {
        this._meals.forEach(meal => this._displayNewItem('meal', meal));
        this._workouts.forEach(workout => this._displayNewItem('workout', workout));
    }

    get #caloriesRemaining() {
        return this._calorieLimit - this._totalCalories;
    }

    get #caloriesConsumed() {
        return this._addCalories(this._meals);
    }

    get #caloriesBurned() {
        return this._addCalories(this._workouts);
    }

    _displayCaloriesTotal() {
        this._getCalorieElement('total').innerText = this._totalCalories;
    }

    _displayCalorieLimit() {
        this._getCalorieElement('limit').innerText = this._calorieLimit;
    }

    _displayCaloriesRemaining() {
        this._getCalorieElement('remaining').innerText = this.#caloriesRemaining;
    }

    _displayCaloriesConsumed() {
        this._getCalorieElement('consumed').innerText = this.#caloriesConsumed;
    }

    _displayCaloriesBurned() {
        this._getCalorieElement('burned').innerText = this.#caloriesBurned;
    }

    _getCalorieElement(name) {
        return document.getElementById(`calories-${name}`);
    }

    _addCalories(aElement) {
        let calories = 0;
        for (const element of aElement) {
            calories += element.calories;
        }
        return calories;
    }

    _displayCaloriesProgress() {
        const progressBar = this._getCalorieElement('progress');
        const caloriePercentage = (this._totalCalories / this._calorieLimit) * 100;
        const width = Math.min(caloriePercentage, 100);
        progressBar.style.width = `${width}%`;

    }

    _displayProgressAlert() {
        const progressBar = this._getCalorieElement('progress');
        if (!this._danger) {
            progressBar.classList.replace('bg-danger', 'bg-success');
        } else {
            progressBar.classList.replace('bg-success', 'bg-danger');
        }
    }

    _displayCaloriesAlert() {
        const remainingCard = this._getCalorieElement('remaining').parentElement.parentElement;
        if (this.#caloriesRemaining <= 0) {
            remainingCard.classList.replace('bg-light', 'bg-danger');
            this._danger = true;
        } else {
            remainingCard.classList.replace('bg-danger', 'bg-light');
            this._danger = false;
        }

        this._displayProgressAlert();
    }

    _removeItem(aItems, id) {
        return aItems.filter(function(item) {
            return item.id !== id;
        })
    }

    _getItem(aItems, id) {
        return aItems.find((item) => item.id === id);
    }

    _displayNewItem(type, obj) {
        const typeLc = type.toLowerCase();
        const items = document.getElementById(`${typeLc}-items`);
        const itemsCard = document.createElement('div');
        itemsCard.classList.add('card', 'my-2');
        itemsCard.setAttribute('data-id', obj.id);
        itemsCard.innerHTML = `
            <div class="card-body">
                <div class="d-flex align-items-center justify-content-between">
                    <h4 class="mx-1">${obj.name}</h4>
                    <div class="fs-1 bg-primary text-white text-center rounded-2 px-2 px-sm-5">
                        ${obj.calories}
                    </div>
                    <button class="delete btn btn-danger btn-sm mx-2">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
            </div>
        `;
        items.appendChild(itemsCard);
    }

    _renderStats() {
        this._displayCaloriesTotal();
        this._displayCalorieLimit();
        this._displayCaloriesConsumed();
        this._displayCaloriesBurned();
        this._displayCaloriesRemaining();
        this._displayCaloriesProgress();
        this._displayCaloriesAlert();
    }
}

export default CalorieTracker;