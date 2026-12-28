function piece(p){
let w=p===p.toUpperCase(),k=p.toUpperCase(),ink=w?'#101934':'#ffedd0',fill=w?'#fffaf0':'#101931',d={K:'M14 37L10 22Q7 11 20 16L25 20Q42 8 40 22L36 37Z M25 5V18M19 10H31',Q:'M14 37L6 12L17 23L25 6L33 23L44 12L36 37Z',R:'M13 38L16 21L11 18V8H18V13H22V8H28V13H32V8H39V18L34 21L37 38Z',N:'M10 38Q12 30 23 23L13 26L7 21L18 11L17 5L25 9Q41 10 39 38Z',B:'M13 37L20 28Q6 21 25 5Q44 21 30 28L37 37Z M31 13L24 21',P:'M14 38L20 26A10 10 0 1 1 30 26L36 38Z',
 C:'M8 10Q18 11 25 7Q32 11 42 10C42 24 37 32 27 37H23C13 32 8 24 8 10Z',
 A:'M33 8C22 5 11 11 11 21C11 31 22 35 31 31Q37 29 40 22C26 30 18 14 33 8Z'
}[k]
const detail={
 C:'<path d="M25 12V28M18 18H32" stroke-width="2.8"/><path d="M22.5 27L25 32L27.5 27Z" fill="'+ink+'" stroke="none"/>',
 A:'<path d="M18 31Q17 34 12 37H38Q33 34 32 31Z"/>',
 N:'<circle cx="21" cy="16" r="1"/>'
}
return '<g stroke="'+ink+'" fill="'+fill+'" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round"><path d="'+d+'"/>'+(detail[k]||'')+'<path d="M12 37H38L42 44H8Z"/></g>'
}
function icon(p){return '<svg viewBox="0 0 50 50">'+piece(p)+'</svg>'}
