export function create(){
	const data = Object.create(null), order = Object.create(null), cache = Object.create(null), dirty = Object.create(null), listeners = Object.create(null), o = {
		subscribe(table, callback){
			(listeners[table] ||= new Set()).add(callback);
			
			return function unsubscribe(){
				const set = listeners[table];
				if(!set) return;
				
				set.delete(callback);
				if(!set.size) delete listeners[table];
			};
		},
		get(table){
			return get(table);
		},
		put(table, entries){
			const map = data[table] ||= new Map();
			for(const entry of entries) map.set(entry.id, Object.freeze(entry));
			delete cache[table];
			dirty[table] = true;
			notify(table);
		},
		delete(table, ids){
			const map = data[table];
			if(!map?.size) return;
			
			let changed = false;
			for(const id of ids){
				if(map.delete(id)) changed = true;
			}
			if(!changed) return;
			
			if(cache[table]){
				const deleted = new Set(ids);
				cache[table] = Object.freeze(cache[table].filter(entry=>
					!deleted.has(entry.id)
				));
			}
			notify(table);
		},
		replace(table, entries){
			data[table] = new Map(
				entries.data.map(entry=>[
					entry.id,
					Object.freeze(entry)
				])
			);
			order[table] = entries.order;
			delete cache[table];
			dirty[table] = false;
			notify(table);
		},
		clear(){
			for(const table of Object.keys(data)){
				data[table] = new Map();
				delete order[table];
				delete dirty[table];
				cache[table] = Object.freeze([]);
				notify(table);
			}
		}
	};
	
	function get(table){
		if(cache[table]) return cache[table];
		
		const map = data[table];
		if(!map?.size) return cache[table] = Object.freeze([]);
		
		let values = Array.from(map.values());
		if(dirty[table]){
			const key = order[table];
			if(key){
				values.sort((a, b)=>{
					if(a[key] < b[key]) return -1;
					if(a[key] > b[key]) return 1;
					return 0;
				});
			}
			dirty[table] = false;
		}
		return cache[table] = Object.freeze(values);
	}
	
	function notify(table){
		const set = listeners[table];
		if(!set) return;
		
		const values = get(table);
		for(const callback of [...set]) callback(values);
	}
	
	return Object.freeze(o);
}