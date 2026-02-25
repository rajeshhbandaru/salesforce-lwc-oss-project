import { api, LightningElement } from 'lwc';

export default class CustomInput extends LightningElement {
    @api name = 'field';
    @api type = 'text';
    @api required = false;
    @api label = 'form Label'

    get uniqueId() {
        return `${this.name}-${Math.random().toString(16).slice(2)}`
    }

    inputHandler(event) {
        const { name, value } = event.target;
        // console.log({ name, value });
        this.dispatchEvent(new CustomEvent("formchange", {
            detail: {
                name,
                value
            }
        }));
    }
}