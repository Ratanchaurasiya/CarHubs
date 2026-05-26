
function addRadioOption(label, value) {
    const radioGroup = document.getElementById('radioGroup');
    if (radioGroup) {
        const newRadio = document.createElement('input');
        newRadio.type = 'radio';
        newRadio.name = 'myRadio';
        newRadio.value = value;
        radioGroup.appendChild(newRadio);
        radioGroup.appendChild(document.createTextNode(label));
        radioGroup.appendChild(document.createElement('br'));
    }
}
function addCheckboxOption(label, value) {
    const checkboxGroup = document.getElementById('checkboxGroup');
    if (checkboxGroup) {
        const newCheckbox = document.createElement('input');
        newCheckbox.type = 'checkbox';
        newCheckbox.name = 'myCheckbox';
        newCheckbox.value = value;
        checkboxGroup.appendChild(newCheckbox);
        checkboxGroup.appendChild(document.createTextNode(label));
        checkboxGroup.appendChild(document.createElement('br'));
    }
}

function addElement(tagName, text, parentId) {
    const parent = document.getElementById(parentId);
    if (parent) {
        const el = document.createElement(tagName);
        el.textContent = text;
        parent.appendChild(el);
        return el;
    }
    return null;
}
function changeElementText(elementId, newText) {
    const el = document.getElementById(elementId);
    if (el) {
        el.textContent = newText;
    }
}


function removeElement(elementId) {
    const el = document.getElementById(elementId);
    if (el && el.parentNode) {
        el.parentNode.removeChild(el);
    }
}
