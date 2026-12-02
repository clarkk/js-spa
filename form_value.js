import * as fmt from 'fmt';

export const html = {
	field(value, label=null, width=null){
		return `
			<div class="field ${label ? 'field-label' : ''}" style="width:${field_width(width)}">
				${label ? `<label>${fmt.html(label)}</label>` : ''}
				<div class="field-value">${fmt.html(value)}</div>
			</div>
		`;
	}
};

function field_width(width){
	return Number.isFinite(width) ? width+'rem' : (width || '100%');
}