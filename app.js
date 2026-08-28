const TIPOS_POSSIVEIS = [
    'Alimentação',
    'Educação',
    'Lazer',
    'Saúde',
    'Transporte',
    'Moradia'
];

const STATUS_POSSIVEIS = [
    'Pendente',
    'Comprado'
];

class Despesa {
    constructor(ano, mes, dia, tipo, descricao, valor, status) {
        this.ano = ano;
        this.mes = mes;
        this.dia = dia;
        this.tipo = tipo;
        this.descricao = descricao;
        this.valor = valor;
        this.status = status;
    }

    validarDados() {
        for (let i in this) {
            if (this[i] == undefined || this[i] == '' || this[i] == null) {
                return false;
            }
            if (i == 'dia' && (Number.isNaN(Number(this[i])) || this[i] <= 0 || this[i] > 31)) {
                return false;
            }
            if (i == 'valor' && (Number.isNaN(Number(this[i])) || this[i] <=0 )) {
                return false;
            }
        }
        return true;
    }
}

class Bd {
    constructor() {
        let id = localStorage.getItem('id');
        if (id === null) {
            localStorage.setItem('id', 0);
        }
    }

    getProximoId() {
        return parseInt(localStorage.getItem('id')) + 1;
    }

    gravar(d, id) {
        localStorage.setItem(id, JSON.stringify(d));
        localStorage.setItem('id', id);
    }

    recuperarTodosRegistros() {
        let despesas = Array();
        let id = localStorage.getItem('id');
        for (let i = 1; i <= id; i++) {
            let despesa = JSON.parse(localStorage.getItem(i));
            if (despesa === null) {
                continue;
            }
            despesa.id = i;
            despesas.push(despesa);
        }
        return despesas;
    }

    pesquisar(despesa) {
        let despesasFiltradas = this.recuperarTodosRegistros();
        for(let i in despesa) {
            if (i != 'id' &&  despesa[i] != '') {
                despesasFiltradas = despesasFiltradas.filter(d => d[i] == despesa[i]);
            }
        }
        return despesasFiltradas;
    }

    remover(id) {
        localStorage.removeItem(id);
    }
}

let bd = new Bd();

function cadastrarDespesa() {
    let despesa = coletarDadosDespesaParaGravar();
    if (despesa.validarDados()) {
        bd.gravar(despesa, bd.getProximoId());
        alert('Despesa cadastrada com sucesso!');
    } else {
        alert('Todos os campos devem ser preenchidos!');
    }
}

function carregaListaDespesas(despesas, listaDespesas, totalPendenteValor, totalCompradoValor, totalValor, idEditando) {
    let totalPendente = 0;
    let totalComprado = 0;
    let total = 0;

    // Limpar a tabela antes de carregar
    listaDespesas.innerHTML = '';

    despesas.forEach(function(d) {
        d.id != idEditando ? imprimirLinhaPadrao(d, listaDespesas) : imprimirLinhaEditando(d, listaDespesas);

//        let linha = listaDespesas.insertRow();
//        linha.insertCell(0).innerHTML = `${d.dia}/${d.mes}/${d.ano}`;
//        linha.insertCell(1).innerHTML = TIPOS_POSSIVEIS[d.tipo];
//        linha.insertCell(2).innerHTML = d.descricao;
//        linha.insertCell(3).innerHTML = parseFloat(d.valor).toFixed(2);
//        linha.insertCell(4).innerHTML = STATUS_POSSIVEIS[d.status];
//        d.status == 0
//        ? linha.insertCell(5).innerHTML = `<button class="btn btn-primary" onclick="alternarComprado(${d.id})"><i class="fas fa-check"></i></button>`
//        : linha.insertCell(5).innerHTML = `<button class="btn btn-danger" onclick="alternarComprado(${d.id})"><i class="fas fa-times"></i></button>`;
//        linha.insertCell(6).innerHTML = `<button class="btn btn-primary" onclick="editarItem(${d.id})"><i class="fas fa-edit"></i></button>`;
//        linha.insertCell(7).innerHTML = `<button class="btn btn-danger" onclick="removerDespesa(${d.id})"><i class="fas fa-trash"></i></button>`;
        
        d.status == 0 ? totalPendente += parseFloat(d.valor) : totalComprado += parseFloat(d.valor);
        total += parseFloat(d.valor);
    });

    totalPendenteValor.innerHTML = totalPendente.toFixed(2);
    totalCompradoValor.innerHTML = totalComprado.toFixed(2);
    totalValor.innerHTML = total.toFixed(2);
}

function pesquisarDespesa() {
    carregaListaDespesas(bd.pesquisar(coletarDadosDespesaParaPesquisar()), document.getElementById('listaDespesas'), document.getElementById('totalPendenteValor'), document.getElementById('totalCompradoValor'), document.getElementById('totalValor'), 0);
}

function removerDespesa(id) {
    bd.remover(id);
    carregaListaDespesas(bd.recuperarTodosRegistros(), document.getElementById('listaDespesas'), document.getElementById('totalPendenteValor'), document.getElementById('totalCompradoValor'), document.getElementById('totalValor'), 0);
}

function carregaListaDespesasPelaPrimeiraVez() {
    carregaListaDespesas(bd.recuperarTodosRegistros(), document.getElementById('listaDespesas'), document.getElementById('totalPendenteValor'), document.getElementById('totalCompradoValor'), document.getElementById('totalValor'), 0);
}

function coletarDadosDespesa() {
    return new Despesa(
        document.getElementById('ano').value,
        document.getElementById('mes').value,
        document.getElementById('dia').value,
        document.getElementById('tipo').value,
        document.getElementById('descricao').value,
        document.getElementById('valor').value
    );
}

function coletarDadosDespesaParaPesquisar() {
    return Object.assign(coletarDadosDespesa(), { status: document.getElementById('status').value });
}

function coletarDadosDespesaParaGravar() {
    return Object.assign(coletarDadosDespesa(), { status: "0"});
}

function alternarComprado(id) {
    localStorage.setItem(id, JSON.stringify(alternarStatus(JSON.parse(localStorage.getItem(id)))));
    carregaListaDespesas(bd.recuperarTodosRegistros(), document.getElementById('listaDespesas'), document.getElementById('totalPendenteValor'), document.getElementById('totalCompradoValor'), document.getElementById('totalValor'), 0);
}

function editarItem(id) {
    carregaListaDespesas(bd.recuperarTodosRegistros(), document.getElementById('listaDespesas'), document.getElementById('totalPendenteValor'), document.getElementById('totalCompradoValor'), document.getElementById('totalValor'), id);
}

function alternarStatus(despesa) {
    despesa.status == 0 ? despesa.status = 1 : despesa.status = 0;
    return despesa;
}

function imprimirLinhaPadrao(d, listaDespesas) {
    let linha = listaDespesas.insertRow();
    linha.insertCell(0).innerHTML = `${d.dia}/${d.mes}/${d.ano}`;
    linha.insertCell(1).innerHTML = TIPOS_POSSIVEIS[d.tipo];
    linha.insertCell(2).innerHTML = d.descricao;
    linha.insertCell(3).innerHTML = parseFloat(d.valor).toFixed(2);
    linha.insertCell(4).innerHTML = STATUS_POSSIVEIS[d.status];
    d.status == 0 ?
      linha.insertCell(5).innerHTML = `<button class="btn btn-primary" onclick="alternarComprado(${d.id})"><i class="fas fa-check"></i></button>`
    : linha.insertCell(5).innerHTML = `<button class="btn btn-danger" onclick="alternarComprado(${d.id})"><i class="fas fa-times"></i></button>`;
    linha.insertCell(6).innerHTML = `<button class="btn btn-primary" onclick="editarItem(${d.id})"><i class="fas fa-edit"></i></button>`;
    linha.insertCell(7).innerHTML = `<button class="btn btn-danger" onclick="removerDespesa(${d.id})"><i class="fas fa-trash"></i></button>`;
}

function imprimirLinhaEditando(d, listaDespesas) {
    let linha = listaDespesas.insertRow();
    linha.insertCell(0).innerHTML = `<select class="form-control" id="anoEditando">
                                        <option value="">Ano</option>
                                        <option value="2018">2018</option>
                                    </select>`
    linha.insertCell(1).innerHTML = `<select class="form-control" id="mesEditando">
                                        <option value="">Mês</option>
                                        <option value="1">Janeiro</option>
                                        <option value="2">Fevereiro</option>
                                        <option value="3">Março</option>
                                        <option value="4">Abril</option>
                                        <option value="5">Maio</option>
                                        <option value="6">Junho</option>
                                        <option value="7">Julho</option>
                                        <option value="8">Agosto</option>
                                        <option value="9">Setembro</option>
                                        <option value="10">Outubro</option>
                                        <option value="11">Novembro</option>
                                        <option value="12">Dezembro</option>
                                    </select>`
    linha.insertCell(2).innerHTML = `<input type="text" class="form-control" placeholder="Dia" id="diaEditando" />`
    linha.insertCell(3).innerHTML = `<select class="form-control" id="tipoEditando">
                                        <option value="">Tipo</option>
                                        <option value="0">Alimentação</option>
                                        <option value="1">Educação</option>
                                        <option value="2">Lazer</option>
                                        <option value="3">Saúde</option>
                                        <option value="4">Transporte</option>
                                        <option value="5">Moradia</option>
                                    </select>`
    linha.insertCell(4).innerHTML = `<input type="text" class="form-control" placeholder="Descrição" id="descricaoEditando" />`
    linha.insertCell(5).innerHTML = `<input type="text" class="form-control" placeholder="Valor" id="valorEditando" />`                         
    linha.insertCell(6).innerHTML = `<select class="form-control" id="statusEditando">
                                        <option value="">Status</option>
                                        <option value="0">Pendente</option>
                                        <option value="1">Comprado</option>
                                    </select>`
    linha.insertCell(7).innerHTML = `<button class="btn btn-primary" onclick="salvarEdicao(${d.id})"><i class="fas fa-check"></i></button>`;
    linha.insertCell(8).innerHTML = `<button class="btn btn-danger" onclick="removerDespesa(${d.id})"><i class="fas fa-trash"></i></button>`;
}

function salvarEdicao(id) {
    let despesa = coletarDadosDespesaEditando();
    if (despesa.validarDados()) {
        bd.gravar(despesa, id);
        alert('Despesa cadastrada com sucesso!');
        carregaListaDespesas(bd.recuperarTodosRegistros(), document.getElementById('listaDespesas'), document.getElementById('totalPendenteValor'), document.getElementById('totalCompradoValor'), document.getElementById('totalValor'), 0);
    } else {
        alert('Todos os campos devem ser preenchidos!');
    }
}

function coletarDadosDespesaEditando() {
    return new Despesa(
        document.getElementById('anoEditando').value,
        document.getElementById('mesEditando').value,
        document.getElementById('diaEditando').value,
        document.getElementById('tipoEditando').value,
        document.getElementById('descricaoEditando').value,
        document.getElementById('valorEditando').value,
        document.getElementById('statusEditando').value
    );
}