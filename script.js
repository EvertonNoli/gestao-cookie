function abrirIngredientes(){
    document.getElementById("menu-principal").hidden=true;
    document.getElementById("tela-ingredientes").hidden=false;
}

function voltarMenu(){

    cancelarEdicao();

    document.getElementById("menu-principal").hidden=false;
    document.getElementById("tela-ingredientes").hidden = true;
}


//recupera ingredientes salvos
let ingredientes = JSON.parse(    
localStorage.getItem("ingredientes")
)||[];

ingredientes.forEach(function(ingrediente){
    if(!ingrediente.id){
        ingrediente.id = crypto.randomUUID();
    }

    const convertido = converterUnidade(
        ingrediente.quantidade,
        ingrediente.unidade
    );

    ingrediente.custoUnitario =
        ingrediente.preco/convertido.quantidade;

    ingrediente.unidadeCusto = convertido.unidade;
});

    localStorage.setItem(
        "ingredientes",
        JSON.stringify(ingredientes)
    )

//identifica o formulário
const formulario = document.getElementById("form-ingredientes")
let indiceEdicao = null;

//evento de cadastro
formulario.addEventListener("submit", function(evento){
    
    evento.preventDefault();

    const nome = document.getElementById("nome").value.trim();
    const quantidade = Number(document.getElementById("quantidade").value);
    const unidade = document.getElementById("unidade").value;
    const preco = Number(document.getElementById("preco").value);

    if(!nome|| quantidade <=0 || preco<0){
        alert("Preencha os campos corretamente!");
        return;
    }

    const convertido = converterUnidade(quantidade,unidade);
    // Protege as unidades dos ingredientes vinculados
    if (indiceEdicao !== null) {

    const ingredienteOriginal = ingredientes[indiceEdicao];

    if (
        ingredienteEmUso(ingredienteOriginal.id) &&
        convertido.unidade !== ingredienteOriginal.unidadeCusto
    ) {

        alert("Não é possível alterar para uma unidade incompatível, pois este ingrediente está sendo utilizado em uma receita.");

        return;
    }
}

    const ingrediente = {
        id: indiceEdicao === null
        ? crypto.randomUUID()
        : ingredientes[indiceEdicao].id,

        nome: nome,
        quantidade: quantidade,
        unidade: unidade,
        preco: preco,
        custoUnitario: preco/convertido.quantidade,
        unidadeCusto: convertido.unidade
    };

    if(indiceEdicao === null){
        ingredientes.push(ingrediente)
    }else{
        ingredientes[indiceEdicao] = ingrediente;
    }
    localStorage.setItem(
        "ingredientes",
        JSON.stringify(ingredientes)
    );

    mostrarIngredientes();
    cancelarEdicao();

});

//exibre ingredientes cadastrados
function mostrarIngredientes(){

    const lista = document.getElementById("lista-ingredientes");

    const pesquisa = document.getElementById(
        "pesquisa-ingredientes"
    ).value.toLowerCase().trim();

    lista.innerHTML="";

    ingredientes.forEach(function(ingrediente, indice){
        if(!ingrediente.nome.toLowerCase().includes(pesquisa)){
            return;
        }

        const item = document.createElement("div");

        item.className="ingrediente-card";

        const titulo = document.createElement("h3");
        titulo.textContent = ingrediente.nome;

        const quantidade = document.createElement("p");
        quantidade.textContent = "Quantidade: " + 
        ingrediente.quantidade + " " + ingrediente.unidade;

        const preco = document.createElement("p");
        preco.textContent = "Preço Pago: " +
        formatarMoeda(ingrediente.preco);

        const convertido = converterUnidade(
            ingrediente.quantidade,
            ingrediente.unidade
        );

        const custoCalculado = ingrediente.preco/
        convertido.quantidade;
        
        const custo = document.createElement("p");
        custo.textContent = "Custo por " + 
        convertido.unidade + ": " +
        formatarMoeda(custoCalculado, 4);

        const custoMaior = document.createElement("p");

        if(convertido.unidade === "g"){
            custoMaior.textContent = "Custo por kg: " +
            formatarMoeda(custoCalculado*1000);
        }else if(convertido.unidade === "ml"){
            custoMaior.textContent = "Custo por litro: " +
            formatarMoeda(custoCalculado * 1000)
        }else{
            custoMaior.hidden = true;
        }
        
        const botaoEditar = document.createElement("button");

        botaoEditar.textContent = "Editar";
        botaoEditar.className = "botao-editar";

        botaoEditar.onclick = function() {
        editarIngrediente(indice);
    };

    const botaoExcluir = document.createElement("button");

        botaoExcluir.textContent = "Excluir";
        botaoExcluir.className = "botao-excluir";

        botaoExcluir.onclick = function() {
        excluirIngrediente(indice);
};
        item.append(
            titulo, 
            quantidade,
            preco, 
            custo, 
            custoMaior,
            botaoEditar,
            botaoExcluir);
        lista.appendChild(item);
    });

}

// Converte as unidades de medida
function converterUnidade(quantidade, unidade) {

    if (unidade === "kg") {
        return {
            quantidade: quantidade * 1000,
            unidade: "g"
        };
    }

    if (unidade === "l") {
        return {
            quantidade: quantidade * 1000,
            unidade: "ml"
        };
    }

    return {
        quantidade: quantidade,
        unidade: unidade
    };
}

// Formata os valores em reais
function formatarMoeda(valor, casas = 2) {

    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
        minimumFractionDigits: casas,
        maximumFractionDigits: casas
    });
}

// Exclui um ingrediente cadastrado
function excluirIngrediente(indice) {

    const ingrediente = ingredientes[indice];

    if (ingredienteEmUso(ingrediente.id)) {

        alert("Este ingrediente está sendo utilizado em uma receita e não pode ser excluído.");

        return;
    }

    const confirmar = confirm(
        "Deseja realmente excluir este ingrediente?"
    );

    if (!confirmar) {
        return;
    }

    cancelarEdicao();

    ingredientes.splice(indice, 1);

    localStorage.setItem(
        "ingredientes",
        JSON.stringify(ingredientes)
    );

    mostrarIngredientes();
}

    function editarIngrediente(indice){

        const ingrediente = ingredientes[indice];

        indiceEdicao = indice;

        document.getElementById("nome").value =
        ingrediente.nome;

        document.getElementById("quantidade").value =
        ingrediente.quantidade;

        document.getElementById("unidade").value = 
        ingrediente.unidade;

        document.getElementById("preco").value =
        ingrediente.preco;

        document.getElementById("titulo-formulario").textContent =
        "Editar ingrediente";

        document.getElementById("botao-cadastrar").textContent =
        "Salvar alterações";

        document.getElementById("botao-cancelar").hidden = false;

        window.scrollTo({
            top:0,
            behavior: "smooth"
        })
    };


function cancelarEdicao(){
    indiceEdicao = null;

    formulario.reset();
    
    document.getElementById("titulo-formulario").textContent =
    "Cadastrar Ingrediente"

    document.getElementById("botao-cadastrar").textContent =
    "Cadastrar ingrediente";

    document.getElementById("botao-cadastrar").hidden = false;

    document.getElementById("botao-cancelar").hidden = true;
}


document.getElementById("pesquisa-ingredientes").addEventListener(
    "input", function(){
        mostrarIngredientes();
    }
);

// Exibe os ingredientes ao carregar a página
mostrarIngredientes();

function abrirReceitas(){
    document.getElementById("menu-principal").hidden = true;
    document.getElementById("tela-receitas").hidden = false;
    carregarIngredientesReceita();
    mostrarIngredientesReceita();
    mostrarReceitas();
}

//retorna ao menu principal
function voltarMenuReceitas(){

    limparFormularioReceita();

    document.getElementById("tela-receitas").hidden = true;
    document.getElementById("menu-principal").hidden = false;
}

function carregarIngredientesReceita(){
    const seletor = document.getElementById(
        "ingrediente-receita"
    )
    
    seletor.innerHTML="";

    const opcaoInicial = document.createElement("option");

    opcaoInicial.value = "";
    opcaoInicial.textContent = "Selecione um ingrediente";

    seletor.appendChild(opcaoInicial);

    ingredientes.forEach(function(ingrediente){
        const opcao = document.createElement("option");
        opcao.value = ingrediente.id;
        opcao.textContent = ingrediente.nome;
        seletor.appendChild(opcao)
    });
}

let ingredientesReceita = [];
let idReceitaEdicao = null;

//Recupera receitas salvas
let receitas = JSON.parse(
    localStorage.getItem("receitas")
)||[];

function adicionarIngredienteReceita(){

    const id = document.getElementById(
        "ingrediente-receita"
    ).value;

    const quantidade = Number(document.getElementById(
        "quantidade-receita"
    ).value);

    const unidade = document.getElementById(
        "unidade-receita"
    ).value;

    if(!id||quantidade<=0){
        alert("Selecione um ingrediente e informe a quantidade");
        return;
    }

    const ingrediente = ingredientes.find(function(item){
        return item.id === id;
    });

    if(!ingrediente){
        alert("Ingrediente não encontrado!");
        return;
    }

    const convertido = converterUnidade(
        quantidade, unidade
    );

    if(convertido.unidade!==ingrediente.unidadeCusto){
        alert("Unidade de medida incompatível!");
        return;
    }

    ingredientesReceita.push({
        ingredienteId:id,
        quantidade:quantidade,
        unidade:unidade
    });

    mostrarIngredientesReceita();

    document.getElementById("quantidade-receita").value = "";
}

// Exibe os ingredientes da receita
function mostrarIngredientesReceita() {

    const lista = document.getElementById(
        "lista-ingredientes-receita"
    );

    lista.innerHTML = "";

    let custoTotal = 0;

    ingredientesReceita.forEach(function(item, indice) {

        const ingrediente = ingredientes.find(function(i) {
            return i.id === item.ingredienteId;
        });

        if (!ingrediente) {
            return;
        }

        const convertido = converterUnidade(
            item.quantidade,
            item.unidade
        );

        const custo = convertido.quantidade *
            ingrediente.custoUnitario;

        custoTotal += custo;

        const card = document.createElement("div");

        card.className = "ingrediente-card";

        const titulo = document.createElement("h3");
        titulo.textContent = ingrediente.nome;

        const quantidade = document.createElement("p");
        quantidade.textContent = "Quantidade: " +
            item.quantidade + " " + item.unidade;

        const valor = document.createElement("p");
        valor.textContent = "Custo: " +
            formatarMoeda(custo);

        const botaoRemover = document.createElement("button");

        botaoRemover.type = "button";
        botaoRemover.textContent = "Remover";
        botaoRemover.className = "botao-excluir";

        botaoRemover.onclick = function() {
            removerIngredienteReceita(indice);
        };

        card.append(titulo, quantidade, valor, botaoRemover);

        lista.appendChild(card);

    });

    const rendimento = Number(document.getElementById(
        "rendimento"
    ).value);

    const custoUnitario = rendimento > 0
        ? custoTotal / rendimento
        : 0;

    document.getElementById("custo-total-receita").textContent =
        formatarMoeda(custoTotal);

    document.getElementById("custo-unitario-receita").textContent =
        formatarMoeda(custoUnitario);
}

// Remove um ingrediente da receita
function removerIngredienteReceita(indice) {

    ingredientesReceita.splice(indice, 1);

    mostrarIngredientesReceita();
}

// Recalcula o custo quando o rendimento mudar
document.getElementById("rendimento")
    .addEventListener("input", function() {

        mostrarIngredientesReceita();

    });

    // Identifica o formulário de receitas
const formularioReceitas = document.getElementById(
    "form-receitas"
);

// Evento de cadastro de receitas
formularioReceitas.addEventListener("submit", function(evento) {

    evento.preventDefault();

    const nome = document.getElementById(
        "nome-receita"
    ).value.trim();

    const rendimento = Number(document.getElementById(
        "rendimento"
    ).value);

    if (!nome || !Number.isInteger(rendimento) ||
        rendimento <= 0 || ingredientesReceita.length === 0) {

        alert("Preencha os dados e adicione os ingredientes.");
        return;
    }

    const receita = {
    id: idReceitaEdicao === null
        ? crypto.randomUUID()
        : idReceitaEdicao,

    nome: nome,
    rendimento: rendimento,
    ingredientes: [...ingredientesReceita]
};

if (idReceitaEdicao === null) {

    receitas.push(receita);

} else {

    const indice = receitas.findIndex(function(item) {
        return item.id === idReceitaEdicao;
    });

    if (indice === -1) {
        alert("Receita não encontrada.");
        return;
    }

    receitas[indice] = receita;
}


    localStorage.setItem(
        "receitas",
        JSON.stringify(receitas)
    );

    limparFormularioReceita();

    mostrarReceitas();

    alert("Receita salva com sucesso!");
});

// Calcula o custo atualizado de uma receita
function calcularCustoReceita(receita) {

    let custoTotal = 0;

    for (const item of receita.ingredientes) {

        const ingrediente = ingredientes.find(function(i) {
            return i.id === item.ingredienteId;
        });

        if (!ingrediente) {
            return null;
        }

        const convertido = converterUnidade(
            item.quantidade,
            item.unidade
        );

        if (convertido.unidade !== ingrediente.unidadeCusto) {
            return null;
        }

        custoTotal += convertido.quantidade *
            ingrediente.custoUnitario;
    }

    return custoTotal;
}

function limparFormularioReceita() {

    idReceitaEdicao = null;

    formularioReceitas.reset();

    ingredientesReceita = [];

    document.getElementById("titulo-receita").textContent =
        "Cadastrar receita";

    document.getElementById("botao-cadastrar-receita")
        .textContent = "Cadastrar receita";

    document.getElementById("botao-cancelar-receita")
        .hidden = true;

    mostrarIngredientesReceita();
}

// Exibe as receitas cadastradas
function mostrarReceitas() {


    const lista = document.getElementById("lista-receitas");

    const pesquisa = document.getElementById(
        "pesquisa-receitas"
    ).value.toLowerCase().trim();

    lista.innerHTML = "";

    receitas.forEach(function(receita) {

        if (!receita.nome.toLowerCase().includes(pesquisa)) {
            return;
        } 

        const custoTotal = calcularCustoReceita(receita);

        const card = document.createElement("div");
        card.className = "ingrediente-card";

        const titulo = document.createElement("h3");
        titulo.textContent = receita.nome;

        const rendimento = document.createElement("p");
        rendimento.textContent = "Rendimento: " +
            receita.rendimento + " cookies";

        const quantidade = document.createElement("p");
        quantidade.textContent = "Ingredientes: " +
            receita.ingredientes.length;

        const total = document.createElement("p");
        const unitario = document.createElement("p");

        if (custoTotal === null) {

            total.textContent = "Custo indisponível";
            unitario.textContent = "Verifique os ingredientes.";

        } else {

            total.textContent = "Custo total: " +
                formatarMoeda(custoTotal);

            unitario.textContent = "Custo por cookie: " +
                formatarMoeda(custoTotal / receita.rendimento);

        }

        // Botão de detalhes
        const botaoDetalhes = document.createElement("button");

            botaoDetalhes.textContent = "Detalhes";
            botaoDetalhes.className = "botao-detalhes";

            botaoDetalhes.onclick = function() {
                mostrarDetalhesReceita(receita.id);
        };

            // Botão de edição
        const botaoEditar = document.createElement("button");

            botaoEditar.textContent = "Editar";
            botaoEditar.className = "botao-editar";

            botaoEditar.onclick = function() {
                editarReceita(receita.id);
        };

            // Botão de exclusão
        const botaoExcluir = document.createElement("button");

            botaoExcluir.textContent = "Excluir";
            botaoExcluir.className = "botao-excluir";

            botaoExcluir.onclick = function() {
                excluirReceita(receita.id);
        };

        card.append(
            titulo,
            rendimento,
            quantidade,
            total,
            unitario,
            botaoDetalhes,
            botaoEditar,
            botaoExcluir
        );

        lista.appendChild(card);

    });
}

// Exibe os detalhes de uma receita
function mostrarDetalhesReceita(id) {

    const receita = receitas.find(function(item) {
        return item.id === id;
    });

    if (!receita) {
        return;
    }

    let detalhes = receita.nome + "\n\n";

    detalhes += "Rendimento: " +
        receita.rendimento + " cookies\n\n";

    detalhes += "Ingredientes:\n\n";

    receita.ingredientes.forEach(function(item) {

        const ingrediente = ingredientes.find(function(i) {
            return i.id === item.ingredienteId;
        });

        if (!ingrediente) {
            detalhes += "Ingrediente indisponível\n";
            return;
        }

        const convertido = converterUnidade(
            item.quantidade,
            item.unidade
        );

        if (convertido.unidade !== ingrediente.unidadeCusto) {
            detalhes += ingrediente.nome +
                " - Unidade incompatível\n";
            return;
        }

        const custo = convertido.quantidade *
            ingrediente.custoUnitario;

        detalhes += ingrediente.nome + " - " +
            item.quantidade + " " +
            item.unidade + " - " +
            formatarMoeda(custo) + "\n";
    });

    const custoTotal = calcularCustoReceita(receita);

    if (custoTotal !== null) {

        detalhes += "\nCusto total: " +
            formatarMoeda(custoTotal);

        detalhes += "\nCusto por cookie: " +
            formatarMoeda(custoTotal / receita.rendimento);

    } else {
        detalhes += "\nCusto indisponível.";
    }

    alert(detalhes);
}

// Exclui uma receita cadastrada
function excluirReceita(id) {

    if (receitaEmUso(id)) {

    alert("Esta receita possui registros vinculados e não pode ser excluída.");

    return;
}

    const confirmar = confirm(
        "Deseja realmente excluir esta receita?"
    );

    if (!confirmar) {
        return;
    }

    if (idReceitaEdicao === id) {
        limparFormularioReceita();
    }

    receitas = receitas.filter(function(receita) {
        return receita.id !== id;
    });

    localStorage.setItem(
        "receitas",
        JSON.stringify(receitas)
    );

    mostrarReceitas();
}

// Edita uma receita cadastrada
function editarReceita(id) {

    const receita = receitas.find(function(item) {
        return item.id === id;
    });

    if (!receita) {
        return;
    }

    idReceitaEdicao = id;

    formularioReceitas.reset();

    document.getElementById("nome-receita").value =
        receita.nome;

    document.getElementById("rendimento").value =
        receita.rendimento;

    ingredientesReceita = receita.ingredientes.map(
        function(item) {
            return { ...item };
        }
    );

    document.getElementById("titulo-receita").textContent =
        "Editar receita";

    document.getElementById("botao-cadastrar-receita")
        .textContent = "Salvar alterações";

    document.getElementById("botao-cancelar-receita")
        .hidden = false;

    mostrarIngredientesReceita();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Pesquisa de receitas em tempo real
document.getElementById("pesquisa-receitas")
    .addEventListener("input", function() {

        mostrarReceitas();

    });

// Verifica se um ingrediente está vinculado a alguma receita
function ingredienteEmUso(id) {

    return receitas.some(function(receita) {

        return receita.ingredientes.some(function(item) {

            return item.ingredienteId === id;

        });

    });
}


// Retorna ao menu principal
function voltarMenuPrecificacao() {

    limparFormularioPrecificacao();

    document.getElementById("tela-precificacao")
        .hidden = true;

    document.getElementById("menu-principal")
        .hidden = false;
}

// Carrega as receitas na tela de precificação
function carregarReceitasPrecificacao() {

    const seletor = document.getElementById(
        "receita-precificacao"
    );

    seletor.innerHTML = "";

    const opcaoInicial = document.createElement("option");

    opcaoInicial.value = "";
    opcaoInicial.textContent = "Selecione uma receita";

    seletor.appendChild(opcaoInicial);

    receitas.forEach(function(receita) {

        const opcao = document.createElement("option");

        opcao.value = receita.id;
        opcao.textContent = receita.nome;

        seletor.appendChild(opcao);

    });
}

// Atualiza o custo dos ingredientes na precificação
function atualizarCustoIngredientes() {

    const id = document.getElementById(
        "receita-precificacao"
    ).value;

    const campoCusto = document.getElementById(
        "custo-ingredientes-precificacao"
    );

    const receita = receitas.find(function(item) {
        return item.id === id;
    });

    if (!receita) {

        campoCusto.textContent = "R$ 0,00";
        return;
    }

    const custoTotal = calcularCustoReceita(receita);

    if (custoTotal === null) {

        campoCusto.textContent = "Custo indisponível";
        return;
    }

    const custoUnitario = custoTotal / receita.rendimento;

    campoCusto.textContent = formatarMoeda(custoUnitario);
}

// Detecta a mudança da receita selecionada
document.getElementById("receita-precificacao")
    .addEventListener("change", function() {

        atualizarCustoIngredientes();

    });


// Calcula o custo da embalagem por cookie
function calcularCustoEmbalagem() {

    const precoPacote = Number(document.getElementById(
        "preco-pacote-embalagem"
    ).value);

    const quantidade = Number(document.getElementById(
        "quantidade-embalagens"
    ).value);

    const custoFita = Number(document.getElementById(
        "custo-fita"
    ).value);

    if (quantidade <= 0 || precoPacote < 0 || custoFita < 0) {

        document.getElementById("custo-embalagem")
            .textContent = "Valor inválido";

        return null;
    }

    const custoEmbalagem = (precoPacote / quantidade) + custoFita;

    document.getElementById("custo-embalagem")
        .textContent = formatarMoeda(custoEmbalagem);

    return custoEmbalagem;
}

// Calcula o custo da mão de obra por cookie
function calcularCustoMaoObra() {

    const id = document.getElementById(
        "receita-precificacao"
    ).value;

    const receita = receitas.find(function(item) {
        return item.id === id;
    });

    const valorHora = Number(document.getElementById(
        "valor-hora-trabalho"
    ).value);

    const tempo = Number(document.getElementById(
        "tempo-producao"
    ).value);

    const campoCusto = document.getElementById(
        "custo-mao-obra"
    );

    if (!receita || receita.rendimento <= 0) {

        campoCusto.textContent = "R$ 0,00";
        return null;
    }

    if (valorHora < 0 || tempo < 0) {

        campoCusto.textContent = "Valor inválido";
        return null;
    }

    const custoTotal = valorHora * (tempo / 60);

    const custoUnitario = custoTotal / receita.rendimento;

    campoCusto.textContent = formatarMoeda(custoUnitario);

    return custoUnitario;
}

// Atualiza os custos adicionais em tempo real
document.getElementById("form-precificacao")
    .addEventListener("input", function() {

        
        atualizarCustoIngredientes();
        calcularCustoEmbalagem();
        calcularCustoMaoObra();
        calcularPrecoVenda();
        calcularPrecoPraticado();        

    });

// Calcula o custo total por cookie
function calcularCustoTotalPrecificacao() {

    const id = document.getElementById(
        "receita-precificacao"
    ).value;

    const receita = receitas.find(function(item) {
        return item.id === id;
    });

    if (!receita || receita.rendimento <= 0) {
        return null;
    }

    const custoReceita = calcularCustoReceita(receita);

    if (custoReceita === null) {
        return null;
    }

    const ingredientes = custoReceita / receita.rendimento;

    const embalagem = calcularCustoEmbalagem();

    const maoObra = calcularCustoMaoObra();

    const energia = Number(document.getElementById(
        "custo-energia"
    ).value);

    const gas = Number(document.getElementById(
        "custo-gas"
    ).value);

    const outros = Number(document.getElementById(
        "outros-custos"
    ).value);

    if (
        embalagem === null ||
        maoObra === null ||
        energia < 0 ||
        gas < 0 ||
        outros < 0
    ) {
        return null;
    }

    return ingredientes + embalagem + maoObra +
        energia + gas + outros;
}

// Calcula o preço de venda sugerido
function calcularPrecoVenda() {

    const custoTotal = calcularCustoTotalPrecificacao();

    const taxas = Number(document.getElementById(
        "taxas-venda"
    ).value);

    const margem = Number(document.getElementById(
        "margem-lucro"
    ).value);

    const campoCusto = document.getElementById(
        "custo-total-precificacao"
    );

    const campoMarkup = document.getElementById(
        "markup-precificacao"
    );

    const campoPreco = document.getElementById(
        "preco-sugerido"
    );

    const campoLucro = document.getElementById(
        "lucro-estimado"
    );

    campoCusto.textContent = custoTotal === null
        ? "Indisponível"
        : formatarMoeda(custoTotal);

    if (
        custoTotal === null ||
        taxas < 0 ||
        margem < 0 ||
        taxas + margem >= 100
    ) {

        campoMarkup.textContent = "—";
        campoPreco.textContent = "Indisponível";
        campoLucro.textContent = "—";

        return;
    }

    const divisor = 1 - ((taxas + margem) / 100);

    const markup = 1 / divisor;

    const precoVenda = Math.ceil(
        custoTotal * markup * 100
    ) / 100;

    const valorTaxas = precoVenda * (taxas / 100);

    const lucro = precoVenda - custoTotal - valorTaxas;

    campoMarkup.textContent = markup.toFixed(2)
        .replace(".", ",");

    campoPreco.textContent = formatarMoeda(precoVenda);

    campoLucro.textContent = formatarMoeda(lucro);
}

// Analisa o preço de venda praticado
function calcularPrecoPraticado() {

    const custoTotal = calcularCustoTotalPrecificacao();

    const preco = Number(document.getElementById(
        "preco-praticado"
    ).value);

    const taxas = Number(document.getElementById(
        "taxas-venda"
    ).value);

    const campoResultado = document.getElementById(
        "resultado-praticado"
    );

    const campoMargem = document.getElementById(
        "margem-efetiva"
    );

    if (
        custoTotal === null ||
        preco <= 0 ||
        taxas < 0 ||
        taxas >= 100
    ) {

        campoResultado.textContent = "—";
        campoMargem.textContent = "—";

        return;
    }

    const valorTaxas = preco * (taxas / 100);

    const resultado = preco - custoTotal - valorTaxas;

    const margemEfetiva = (resultado / preco) * 100;

    campoResultado.textContent = formatarMoeda(resultado);

    campoMargem.textContent = margemEfetiva.toFixed(2)
        .replace(".", ",") + "%";

    const cor = resultado >= 0
        ? "#38784a"
        : "#c0392b";

    campoResultado.style.color = cor;

    campoMargem.style.color = cor;
}

// Recupera as precificações salvas
let precificacoes = JSON.parse(
    localStorage.getItem("precificacoes")
) || [];

let idPrecificacaoEdicao = null;

// Identifica o formulário de precificação
const formularioPrecificacao = document.getElementById(
    "form-precificacao"
);

// Evento de cadastro da precificação
formularioPrecificacao.addEventListener("submit", function(evento) {

    evento.preventDefault();

    const receitaId = document.getElementById(
        "receita-precificacao"
    ).value;

    const custoTotal = calcularCustoTotalPrecificacao();

    const taxas = Number(document.getElementById(
        "taxas-venda"
    ).value);

    const margem = Number(document.getElementById(
        "margem-lucro"
    ).value);

    if (
        !receitaId ||
        custoTotal === null ||
        taxas < 0 ||
        margem < 0 ||
        taxas + margem >= 100
    ) {

        alert("Confira os dados da precificação.");
        return;
    }

    const existente = precificacoes.some(function(item) {
        return item.receitaId === receitaId &&
        item.id !== idPrecificacaoEdicao;
    });

    if (existente) {

        alert("Esta receita já possui uma precificação cadastrada.");
        return;
    }

    const precificacao = {

        id: idPrecificacaoEdicao === null
        ?crypto.randomUUID()
        :idPrecificacaoEdicao,

        receitaId: receitaId,

        precoPacote: Number(document.getElementById(
            "preco-pacote-embalagem"
        ).value),

        quantidadeEmbalagens: Number(document.getElementById(
            "quantidade-embalagens"
        ).value),

        custoFita: Number(document.getElementById(
            "custo-fita"
        ).value),

        energia: Number(document.getElementById(
            "custo-energia"
        ).value),

        gas: Number(document.getElementById(
            "custo-gas"
        ).value),

        valorHora: Number(document.getElementById(
            "valor-hora-trabalho"
        ).value),

        tempoProducao: Number(document.getElementById(
            "tempo-producao"
        ).value),

        outros: Number(document.getElementById(
            "outros-custos"
        ).value),

        taxas: taxas,

        margem: margem,

        precoPraticado: Number(document.getElementById(
            "preco-praticado"
        ).value)
    };

    if (idPrecificacaoEdicao === null) {

    precificacoes.push(precificacao);

    } else {

        const indice = precificacoes.findIndex(function(item) {

        return item.id === idPrecificacaoEdicao;

    });

    if (indice === -1) {

        alert("Precificação não encontrada.");
        return;
    }

    precificacoes[indice] = precificacao;
}

    localStorage.setItem(
        "precificacoes",
        JSON.stringify(precificacoes)
    );

    limparFormularioPrecificacao();

    mostrarPrecificacoes();

    alert("Precificação salva com sucesso!");
});

// Calcula os valores atualizados de uma precificação
function calcularPrecificacaoSalva(precificacao) {

    const receita = receitas.find(function(item) {
        return item.id === precificacao.receitaId;
    });

    if (!receita || receita.rendimento <= 0) {
        return null;
    }

    const custoReceita = calcularCustoReceita(receita);

    if (
        custoReceita === null ||
        precificacao.quantidadeEmbalagens <= 0
    ) {
        return null;
    }

    const ingredientes = custoReceita / receita.rendimento;

    const embalagem =
        precificacao.precoPacote /
        precificacao.quantidadeEmbalagens +
        precificacao.custoFita;

    const maoObra =
        precificacao.valorHora *
        (precificacao.tempoProducao / 60) /
        receita.rendimento;

    const custoTotal = ingredientes +
        embalagem +
        maoObra +
        precificacao.energia +
        precificacao.gas +
        precificacao.outros;

    const divisor = 1 -
        ((precificacao.taxas + precificacao.margem) / 100);

    if (divisor <= 0) {
        return null;
    }

    const markup = 1 / divisor;

    const precoSugerido = Math.ceil(
        custoTotal * markup * 100
    ) / 100;

    const resultado = precificacao.precoPraticado -
        custoTotal -
        (precificacao.precoPraticado *
            precificacao.taxas / 100);

    const margemEfetiva = precificacao.precoPraticado > 0
        ? resultado / precificacao.precoPraticado * 100
        : null;

    return {
        custoTotal: custoTotal,
        markup: markup,
        precoSugerido: precoSugerido,
        resultado: resultado,
        margemEfetiva: margemEfetiva
    };
}

// Limpa o formulário de precificação
function limparFormularioPrecificacao() {
    idPrecificacaoEdicao = null;

    formularioPrecificacao.reset();

    document.getElementById("titulo-precificacao")
        .textContent = "Precificação";

    document.getElementById("botao-salvar-precificacao")
        .textContent = "Salvar precificação";

    document.getElementById("botao-cancelar-precificacao")
        .hidden = true;

    atualizarCustoIngredientes();
    calcularCustoEmbalagem();
    calcularCustoMaoObra();
    calcularPrecoVenda();
    calcularPrecoPraticado();
    
}

// Exibe as precificações cadastradas
function mostrarPrecificacoes() {

    const lista = document.getElementById(
        "lista-precificacoes"
    );

    const pesquisa = document.getElementById(
        "pesquisa-precificacoes"
    ).value.toLowerCase().trim();

    lista.innerHTML = "";

    precificacoes.forEach(function(precificacao) {

        const receita = receitas.find(function(item) {
            return item.id === precificacao.receitaId;
        });

        const nomeReceita = receita
        ?receita.nome
        :"Receita indisponível";

        if(!nomeReceita.toLowerCase().includes(pesquisa)){
            return;
        }

        const valores = calcularPrecificacaoSalva(
            precificacao
        );

        const card = document.createElement("div");

        card.className = "ingrediente-card";

        const titulo = document.createElement("h3");

        titulo.textContent = receita
            ? receita.nome
            : "Receita indisponível";

        const custo = document.createElement("p");

        const sugerido = document.createElement("p");

        const praticado = document.createElement("p");

        const resultado = document.createElement("p");

        const margem = document.createElement("p");

        if (valores === null) {

            custo.textContent = "Custo indisponível";

        } else {

            custo.textContent = "Custo por cookie: " +
                formatarMoeda(valores.custoTotal);

            sugerido.textContent = "Preço sugerido: " +
                formatarMoeda(valores.precoSugerido);

            if (precificacao.precoPraticado > 0) {

                praticado.textContent = "Preço praticado: " +
                    formatarMoeda(precificacao.precoPraticado);

                resultado.textContent = "Resultado por cookie: " +
                    formatarMoeda(valores.resultado);

                margem.textContent = "Margem efetiva: " +
                    valores.margemEfetiva.toFixed(2)
                    .replace(".", ",") + "%";

                resultado.style.color = valores.resultado >= 0
                    ? "#38784a"
                    : "#c0392b";

                margem.style.color = resultado.style.color;

            } else {

                praticado.textContent =
                    "Preço praticado não informado";
            }
        }
        
                // Botão de edição
        const botaoEditar = document.createElement("button");

        botaoEditar.textContent = "Editar";
        botaoEditar.className = "botao-editar";

        botaoEditar.onclick = function() {

            editarPrecificacao(precificacao.id);

        };

        // Botão de exclusão
        const botaoExcluir = document.createElement("button");

        botaoExcluir.textContent = "Excluir";
        botaoExcluir.className = "botao-excluir";

        botaoExcluir.onclick = function() {

            excluirPrecificacao(precificacao.id);

        };


        card.append(
            titulo,
            custo,
            sugerido,
            praticado,
            resultado,
            margem,
            botaoEditar,
            botaoExcluir
        );

        lista.appendChild(card);

    });
}

function abrirPrecificacao() {

    document.getElementById("menu-principal")
        .hidden = true;

    document.getElementById("tela-precificacao")
        .hidden = false;

    carregarReceitasPrecificacao();

    atualizarCustoIngredientes();

    calcularCustoEmbalagem();

    calcularCustoMaoObra();

    calcularPrecoVenda();

    calcularPrecoPraticado();

    mostrarPrecificacoes();
}

// Edita uma precificação cadastrada
function editarPrecificacao(id) {

    const precificacao = precificacoes.find(function(item) {

        return item.id === id;

    });

    if (!precificacao) {
        return;
    }

    idPrecificacaoEdicao = id;

    document.getElementById("receita-precificacao").value =
        precificacao.receitaId;

    document.getElementById("preco-pacote-embalagem").value =
        precificacao.precoPacote;

    document.getElementById("quantidade-embalagens").value =
        precificacao.quantidadeEmbalagens;

    document.getElementById("custo-fita").value =
        precificacao.custoFita;

    document.getElementById("custo-energia").value =
        precificacao.energia;

    document.getElementById("custo-gas").value =
        precificacao.gas;

    document.getElementById("valor-hora-trabalho").value =
        precificacao.valorHora;

    document.getElementById("tempo-producao").value =
        precificacao.tempoProducao;

    document.getElementById("outros-custos").value =
        precificacao.outros;

    document.getElementById("taxas-venda").value =
        precificacao.taxas;

    document.getElementById("margem-lucro").value =
        precificacao.margem;

    document.getElementById("preco-praticado").value =
        precificacao.precoPraticado > 0
            ? precificacao.precoPraticado
            : "";

    document.getElementById("titulo-precificacao")
        .textContent = "Editar precificação";

    document.getElementById("botao-salvar-precificacao")
        .textContent = "Salvar alterações";

    document.getElementById("botao-cancelar-precificacao")
        .hidden = false;

    atualizarCustoIngredientes();
    calcularCustoEmbalagem();
    calcularCustoMaoObra();
    calcularPrecoVenda();
    calcularPrecoPraticado();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Exclui uma precificação cadastrada
function excluirPrecificacao(id) {

    const confirmar = confirm(
        "Deseja realmente excluir esta precificação?"
    );

    if (!confirmar) {
        return;
    }

    if (idPrecificacaoEdicao === id) {

        limparFormularioPrecificacao();

    }

    precificacoes = precificacoes.filter(function(item) {
        return item.id !== id;

    });

    localStorage.setItem(
        "precificacoes",
        JSON.stringify(precificacoes)
    );

    mostrarPrecificacoes();
}

// Pesquisa de precificações em tempo real
document.getElementById("pesquisa-precificacoes")
    .addEventListener("input", function() {

        mostrarPrecificacoes();

    });

// Verifica se uma receita possui precificação
function receitaEmUso(id) {

    return precificacoes.some(function(item) {

        return item.receitaId === id;

    }) || producoes.some(function(item) {

        return item.receitaId === id;

    }) || vendas.some(function(item) {

        return item.receitaId === id;

    }) || descartes.some(function(item) {

        return item.receitaId === id;

    });
}

// ========================================
// MÓDULO DE PRODUÇÃO
// ========================================

// Abre a tela de produção
function abrirProducao() {

    document.getElementById("menu-principal")
        .hidden = true;

    document.getElementById("tela-producao")
        .hidden = false;

    preencherDataProducao();

    preencherMesProducao();

    carregarReceitasProducao();
    
    carregarReceitasPlanejamento();

    atualizarResumoProducao();

    atualizarPlanejamento();

    mostrarProducoes();
}

// Retorna ao menu principal
function voltarMenuProducao() {

    limparFormularioProducao();

    document.getElementById("tela-producao")
        .hidden = true;

    document.getElementById("menu-principal")
        .hidden = false;
}

// Preenche automaticamente a data atual
function preencherDataProducao() {

    const hoje = new Date();

    const ano = hoje.getFullYear();

    const mes = String(hoje.getMonth() + 1)
        .padStart(2, "0");

    const dia = String(hoje.getDate())
        .padStart(2, "0");

    document.getElementById("data-producao").value =
        `${ano}-${mes}-${dia}`;
}

// Carrega as receitas na tela de produção
function carregarReceitasProducao() {

    const seletor = document.getElementById(
        "receita-producao"
    );

    seletor.innerHTML = "";

    const opcaoInicial = document.createElement(
        "option"
    );

    opcaoInicial.value = "";

    opcaoInicial.textContent =
        "Selecione uma receita";

    seletor.appendChild(opcaoInicial);

    receitas.forEach(function(receita) {

        const opcao = document.createElement(
            "option"
        );

        opcao.value = receita.id;

        opcao.textContent = receita.nome;

        seletor.appendChild(opcao);

    });
}

// Calcula os valores de uma produção
function calcularProducao() {

    const receitaId = document.getElementById(
        "receita-producao"
    ).value;

    const quantidadeProduzida = Number(document.getElementById(
        "quantidade-produzida"
    ).value);

    const quantidadePerdida = Number(document.getElementById(
        "quantidade-perdida"
    ).value);

    if (idProducaoEdicao !== null) {

    const producaoOriginal = producoes.find(function(item) {
        return item.id === idProducaoEdicao;
    });

    if (!producaoOriginal) {
        return null;
    }

    return calcularProducaoHistorica(
        producaoOriginal,
        quantidadeProduzida,
        quantidadePerdida
    );
}

    const receita = receitas.find(function(item) {

        return item.id === receitaId;

    });

    const precificacao = precificacoes.find(function(item) {

        return item.receitaId === receitaId;

    });

    if (
        !receita ||
        !precificacao ||
        !Number.isInteger(quantidadeProduzida) ||
        !Number.isInteger(quantidadePerdida) ||
        quantidadeProduzida <= 0 ||
        quantidadePerdida < 0 ||
        quantidadePerdida > quantidadeProduzida
    ) {

        return null;
    }

    const valores = calcularPrecificacaoSalva(
        precificacao
    );

    if (valores === null) {

        return null;
    }

    const quantidadeDisponivel =
        quantidadeProduzida - quantidadePerdida;

    const custoUnitario = valores.custoTotal;

    const custoTotal =
        custoUnitario * quantidadeProduzida;

    const precoVenda = precificacao.precoPraticado > 0
        ? precificacao.precoPraticado
        : valores.precoSugerido;

    const faturamentoPotencial =
        quantidadeDisponivel * precoVenda;

    const valorTaxas =
        faturamentoPotencial * (precificacao.taxas / 100);

    const resultadoPotencial =
        faturamentoPotencial - custoTotal - valorTaxas;

    return {
    quantidadeProduzida: quantidadeProduzida,
    quantidadePerdida: quantidadePerdida,
    quantidadeDisponivel: quantidadeDisponivel,
    custoUnitario: custoUnitario,
    custoTotal: custoTotal,
    precoVenda: precoVenda,
    taxaPercentual: precificacao.taxas,
    faturamentoPotencial: faturamentoPotencial,
    valorTaxas: valorTaxas,
    resultadoPotencial: resultadoPotencial
};
}

// Atualiza o resumo da produção
function atualizarResumoProducao() {

    const valores = calcularProducao();
    const aviso = document.getElementById(
    "aviso-producao"
);

const receitaId = document.getElementById(
    "receita-producao"
).value;

const possuiPrecificacao = precificacoes.some(
    function(item) {

        return item.receitaId === receitaId;

    }
);

aviso.hidden = true;

if (
    idProducaoEdicao === null &&
    receitaId &&
    !possuiPrecificacao
) {

    aviso.textContent =
        "Esta receita ainda não possui uma precificação cadastrada.";

    aviso.hidden = false;
}

    const campoQuantidade = document.getElementById(
        "quantidade-disponivel"
    );

    const campoCustoUnitario = document.getElementById(
        "custo-unitario-producao"
    );

    const campoCustoTotal = document.getElementById(
        "custo-total-producao"
    );

    const campoFaturamento = document.getElementById(
        "faturamento-potencial"
    );

    const campoResultado = document.getElementById(
        "resultado-potencial"
    );

    if (valores === null) {

        campoQuantidade.textContent = "—";

        campoCustoUnitario.textContent = "—";

        campoCustoTotal.textContent = "—";

        campoFaturamento.textContent = "—";

        campoResultado.textContent = "—";

        return;
    }

    campoQuantidade.textContent =
        valores.quantidadeDisponivel;

    campoCustoUnitario.textContent =
        formatarMoeda(valores.custoUnitario);

    campoCustoTotal.textContent =
        formatarMoeda(valores.custoTotal);

    campoFaturamento.textContent =
        formatarMoeda(valores.faturamentoPotencial);

    campoResultado.textContent =
        formatarMoeda(valores.resultadoPotencial);

    campoResultado.style.color =
        valores.resultadoPotencial >= 0
        ? "#38784a"
        : "#c0392b";
}

// Identifica o formulário de produção
const formularioProducao = document.getElementById(
    "form-producao"
);

// Atualiza os cálculos em tempo real
formularioProducao.addEventListener("input", function() {

    atualizarResumoProducao();

});
// Evento de cadastro de produção
formularioProducao.addEventListener("submit", function(evento) {

    evento.preventDefault();

    const valores = calcularProducao();

    if (valores === null) {

        alert("Confira os dados da produção e a precificação da receita.");

        return;
    }

    const receitaId = document.getElementById(
        "receita-producao"
    ).value;

    const receita = receitas.find(function(item) {

        return item.id === receitaId;

    });

    const campoData = document.getElementById(
        "data-producao"
    );

    if (!campoData.value) {

        preencherDataProducao();

    }

    const producaoOriginal = producoes.find(function(item) {
    return item.id === idProducaoEdicao;
});

    const producao = {

        id: idProducaoEdicao === null
            ? crypto.randomUUID()
            : idProducaoEdicao,

        receitaId: receitaId,

        nomeReceita: producaoOriginal
            ? producaoOriginal.nomeReceita
            : receita.nome,

        data: campoData.value,

        ...valores
    };

    if (idProducaoEdicao === null) {

    producoes.push(producao);

} else {

    const indice = producoes.findIndex(function(item) {

        return item.id === idProducaoEdicao;

    });

    if (indice === -1) {

        alert("Produção não encontrada.");

        return;
    }

    producoes[indice] = producao;
}

    localStorage.setItem(
        "producoes",
        JSON.stringify(producoes)
    );

    limparFormularioProducao();

    mostrarProducoes();

    alert("Produção registrada com sucesso!");
});



// Recupera as produções salvas
let producoes = JSON.parse(
    localStorage.getItem("producoes")
) || [];

let idProducaoEdicao = null;
// Recupera as taxas dos registros antigos
producoes.forEach(function(producao) {

    if (producao.taxaPercentual === undefined) {

        producao.taxaPercentual =
            producao.faturamentoPotencial > 0
            ? (producao.valorTaxas /
                producao.faturamentoPotencial) * 100
            : null;
    }
});

localStorage.setItem(
    "producoes",
    JSON.stringify(producoes)
);

function limparFormularioProducao() {

    idProducaoEdicao = null;

    formularioProducao.reset();

    document.getElementById("receita-producao")
        .disabled = false;

    document.getElementById("titulo-producao")
        .textContent = "Registrar produção";

    document.getElementById("botao-registrar-producao")
        .textContent = "Registrar produção";

    document.getElementById("botao-cancelar-producao")
        .hidden = true;

    preencherDataProducao();

    atualizarResumoProducao();
}

// Formata a data no padrão brasileiro
function formatarData(data) {

    const partes = data.split("-");

    return partes[2] + "/" +
        partes[1] + "/" +
        partes[0];
}

// Exibe o histórico de produção
function mostrarProducoes() {

    atualizarResumoMensal();

    const lista = document.getElementById(
        "lista-producoes"
    );

    const pesquisa = document.getElementById(
        "pesquisa-producoes"
    ).value.toLowerCase().trim();

    lista.innerHTML = "";

    const ordenadas = [...producoes].reverse();

    ordenadas.forEach(function(producao) {

        if (
        !producao.nomeReceita.toLowerCase().includes(pesquisa) &&
        !formatarData(producao.data).includes(pesquisa)
    ) {
        return;
    }

        const card = document.createElement("div");

        card.className = "ingrediente-card";

        const titulo = document.createElement("h3");

        titulo.textContent = producao.nomeReceita;

        const data = document.createElement("p");

        data.textContent = "Data: " +
            formatarData(producao.data);

        const quantidade = document.createElement("p");

        quantidade.textContent = "Quantidade produzida: " +
            producao.quantidadeProduzida;

        const perdas = document.createElement("p");

        perdas.textContent = "Perdas: " +
            producao.quantidadePerdida;

        const disponivel = document.createElement("p");

        disponivel.textContent = "Quantidade aproveitável: " +
            producao.quantidadeDisponivel;

        const custo = document.createElement("p");

        custo.textContent = "Custo total: " +
            formatarMoeda(producao.custoTotal);

        const faturamento = document.createElement("p");

        faturamento.textContent = "Faturamento potencial: " +
            formatarMoeda(producao.faturamentoPotencial);

        const resultado = document.createElement("p");

        resultado.textContent = "Resultado potencial: " +
            formatarMoeda(producao.resultadoPotencial);

        resultado.style.color =
            producao.resultadoPotencial >= 0
            ? "#38784a"
            : "#c0392b";

        // Botão de edição
        const botaoEditar = document.createElement("button");

        botaoEditar.textContent = "Editar";

        botaoEditar.className = "botao-editar";

        botaoEditar.onclick = function() {

        editarProducao(producao.id);

        };

         // Botão de exclusão da produção
        const botaoExcluir = document.createElement("button");

        botaoExcluir.textContent = "Excluir";

        botaoExcluir.className = "botao-excluir";

        botaoExcluir.onclick = function() {

        excluirProducao(producao.id);

        };   

        card.append(
            titulo,
            data,
            quantidade,
            perdas,
            disponivel,
            custo,
            faturamento,
            resultado,
            botaoEditar,
            botaoExcluir
        );

        lista.appendChild(card);

    });
}

// Pesquisa de produções em tempo real
document.getElementById("pesquisa-producoes")
    .addEventListener("input", function() {

        mostrarProducoes();

    });

    // Exclui uma produção cadastrada
function excluirProducao(id) {

    if (producaoEmUso(id)) {

        alert("Esta produção possui vendas vinculadas e não pode ser excluída.");

    return;
}

    const confirmar = confirm(
        "Deseja realmente excluir esta produção?"
    );

    if (!confirmar) {
        return;
    }

    if (idProducaoEdicao === id) {

    limparFormularioProducao();

    }

    producoes = producoes.filter(function(item) {

        return item.id !== id;

    });

    localStorage.setItem(
        "producoes",
        JSON.stringify(producoes)
    );

    mostrarProducoes();
}

// Recalcula uma produção preservando os custos originais
function calcularProducaoHistorica(
    producao,
    quantidadeProduzida,
    quantidadePerdida
) {

    if (
        !Number.isInteger(quantidadeProduzida) ||
        !Number.isInteger(quantidadePerdida) ||
        quantidadeProduzida <= 0 ||
        quantidadePerdida < 0 ||
        quantidadePerdida > quantidadeProduzida
    ) {
        return null;
    }

    const quantidadeDisponivel =
        quantidadeProduzida - quantidadePerdida;

    const custoUnitario = producao.custoUnitario;

    const custoTotal =
        custoUnitario * quantidadeProduzida;

    const precoVenda = producao.precoVenda;

    const faturamentoPotencial =
        quantidadeDisponivel * precoVenda;

    const taxaPercentual = producao.taxaPercentual;

    const valorTaxas =
        faturamentoPotencial * (taxaPercentual / 100);

    const resultadoPotencial =
        faturamentoPotencial - custoTotal - valorTaxas;

    return {
        quantidadeProduzida: quantidadeProduzida,
        quantidadePerdida: quantidadePerdida,
        quantidadeDisponivel: quantidadeDisponivel,
        custoUnitario: custoUnitario,
        custoTotal: custoTotal,
        precoVenda: precoVenda,
        taxaPercentual: taxaPercentual,
        faturamentoPotencial: faturamentoPotencial,
        valorTaxas: valorTaxas,
        resultadoPotencial: resultadoPotencial
    };
}

// Edita uma produção cadastrada
function editarProducao(id) {

    if (producaoEmUso(id)) {

        alert("Esta produção possui vendas vinculadas e não pode ser editada.");

    return;
    }

    const producao = producoes.find(function(item) {

        return item.id === id;

    });

    if (!producao) {
        return;
    }

    if (producao.taxaPercentual === null) {

        alert("Não foi possível recuperar a taxa original desta produção.");

        return;
    }

    const receitaExiste = receitas.some(function(item) {
        return item.id === producao.receitaId;
    });

    if (!receitaExiste) {

        alert("A receita original não está mais cadastrada.");

        return;
    }

    idProducaoEdicao = id;

    document.getElementById("data-producao").value =
        producao.data;

    document.getElementById("receita-producao").value =
        producao.receitaId;

    document.getElementById("receita-producao")
        .disabled = true;

    document.getElementById("quantidade-produzida").value =
        producao.quantidadeProduzida;

    document.getElementById("quantidade-perdida").value =
        producao.quantidadePerdida;

    document.getElementById("titulo-producao")
        .textContent = "Editar produção";

    document.getElementById("botao-registrar-producao")
        .textContent = "Salvar alterações";

    document.getElementById("botao-cancelar-producao")
        .hidden = false;

    atualizarResumoProducao();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Preenche automaticamente o mês atual
function preencherMesProducao() {

    const hoje = new Date();

    const ano = hoje.getFullYear();

    const mes = String(hoje.getMonth() + 1)
        .padStart(2, "0");

    document.getElementById("mes-producao").value =
        `${ano}-${mes}`;
}

// Calcula os indicadores mensais de produção
function calcularResumoMensal() {

    const mes = document.getElementById(
        "mes-producao"
    ).value;

    const producoesMes = producoes.filter(function(item) {

        return mes && item.data.startsWith(mes);

    });

    let produzidos = 0;
    let perdas = 0;
    let aproveitaveis = 0;
    let custo = 0;
    let faturamento = 0;
    let resultado = 0;

    producoesMes.forEach(function(producao) {

        produzidos += producao.quantidadeProduzida;

        perdas += producao.quantidadePerdida;

        aproveitaveis += producao.quantidadeDisponivel;

        custo += producao.custoTotal;

        faturamento += producao.faturamentoPotencial;

        resultado += producao.resultadoPotencial;

    });

    const taxaPerdas = produzidos > 0
        ? (perdas / produzidos) * 100
        : 0;

    return {
        lotes: producoesMes.length,
        produzidos: produzidos,
        perdas: perdas,
        aproveitaveis: aproveitaveis,
        custo: custo,
        faturamento: faturamento,
        resultado: resultado,
        taxaPerdas: taxaPerdas
    };
}

// Atualiza os indicadores mensais na interface
function atualizarResumoMensal() {

    const valores = calcularResumoMensal();

    document.getElementById("mensal-lotes")
        .textContent = valores.lotes;

    document.getElementById("mensal-produzidos")
        .textContent = valores.produzidos;

    document.getElementById("mensal-perdas")
        .textContent = valores.perdas;

    document.getElementById("mensal-aproveitaveis")
        .textContent = valores.aproveitaveis;

    document.getElementById("mensal-taxa-perdas")
        .textContent = valores.taxaPerdas.toFixed(2)
        .replace(".", ",") + "%";

    document.getElementById("mensal-custo")
        .textContent = formatarMoeda(valores.custo);

    document.getElementById("mensal-faturamento")
        .textContent = formatarMoeda(valores.faturamento);

    const campoResultado = document.getElementById(
        "mensal-resultado"
    );

    campoResultado.textContent =
        formatarMoeda(valores.resultado);

    campoResultado.style.color =
        valores.resultado >= 0
        ? "#38784a"
        : "#c0392b";
}

// Atualiza o resumo quando o mês for alterado
document.getElementById("mes-producao")
    .addEventListener("change", function() {

        atualizarResumoMensal();

    });

    // ========================================
// PLANEJAMENTO MENSAL
// ========================================

// Carrega as receitas no simulador
function carregarReceitasPlanejamento() {

    const seletor = document.getElementById(
        "receita-planejamento"
    );

    seletor.innerHTML = "";

    const opcaoInicial = document.createElement("option");

    opcaoInicial.value = "";

    opcaoInicial.textContent = "Selecione uma receita";

    seletor.appendChild(opcaoInicial);

    receitas.forEach(function(receita) {

        const opcao = document.createElement("option");

        opcao.value = receita.id;

        opcao.textContent = receita.nome;

        seletor.appendChild(opcao);

    });
}

// Calcula a produção mensal planejada
function calcularPlanejamento() {

    const receitaId = document.getElementById(
        "receita-planejamento"
    ).value;

    const quantidade = Number(document.getElementById(
        "quantidade-planejamento"
    ).value);

    const frequencia = Number(document.getElementById(
        "frequencia-planejamento"
    ).value);

    const semanas = Number(document.getElementById(
        "semanas-planejamento"
    ).value);

    const perdas = Number(document.getElementById(
        "perdas-planejamento"
    ).value);

    const precificacao = precificacoes.find(function(item) {

        return item.receitaId === receitaId;

    });

    if (
        !precificacao ||
        !Number.isInteger(quantidade) ||
        !Number.isInteger(frequencia) ||
        !Number.isInteger(semanas) ||
        quantidade <= 0 ||
        frequencia <= 0 ||
        semanas <= 0 ||
        semanas > 5 ||
        !Number.isInteger(perdas)||
        perdas<0||
        perdas>quantidade
    ) {
        return null;
    }

    const valores = calcularPrecificacaoSalva(
        precificacao
    );

    if (valores === null) {
        return null;
    }

    const produzidos =
        quantidade * frequencia * semanas;

    const quantidadePerdida =
        perdas*frequencia*semanas;

    const disponiveis =
        produzidos - quantidadePerdida;

    const custo =
        produzidos * valores.custoTotal;

    const precoVenda = precificacao.precoPraticado > 0
        ? precificacao.precoPraticado
        : valores.precoSugerido;

    const faturamento =
        disponiveis * precoVenda;

    const taxas =
        faturamento * (precificacao.taxas / 100);

    const resultado =
        faturamento - custo - taxas;

    return {
        produzidos: produzidos,
        disponiveis: disponiveis,
        custo: custo,
        faturamento: faturamento,
        taxas: taxas,
        resultado: resultado
    };
}

// Atualiza o resumo do planejamento
function atualizarPlanejamento() {

    const valores = calcularPlanejamento();

    const aviso = document.getElementById(
        "aviso-planejamento"
    );

    const receitaId = document.getElementById(
        "receita-planejamento"
    ).value;

    const possuiPrecificacao = precificacoes.some(
        function(item) {

            return item.receitaId === receitaId;

        }
    );

    aviso.hidden = true;

    if (receitaId && !possuiPrecificacao) {

        aviso.textContent =
            "Esta receita ainda não possui uma precificação cadastrada.";

        aviso.hidden = false;
    }

    const campos = [
        "planejamento-produzidos",
        "planejamento-disponiveis",
        "planejamento-custo",
        "planejamento-faturamento",
        "planejamento-taxas",
        "planejamento-resultado"
    ];

    if (valores === null) {

        campos.forEach(function(id) {

            document.getElementById(id)
                .textContent = "—";

        });

        return;
    }

    document.getElementById("planejamento-produzidos")
        .textContent = valores.produzidos;

    document.getElementById("planejamento-disponiveis")
        .textContent = valores.disponiveis;

    document.getElementById("planejamento-custo")
        .textContent = formatarMoeda(valores.custo);

    document.getElementById("planejamento-faturamento")
        .textContent = formatarMoeda(valores.faturamento);

    document.getElementById("planejamento-taxas")
        .textContent = formatarMoeda(valores.taxas);

    const campoResultado = document.getElementById(
        "planejamento-resultado"
    );

    campoResultado.textContent =
        formatarMoeda(valores.resultado);

    campoResultado.style.color =
        valores.resultado >= 0
        ? "#38784a"
        : "#c0392b";
}

const formularioPlanejamento = document.getElementById(
    "form-planejamento"
);

// Atualiza a simulação em tempo real
formularioPlanejamento.addEventListener("input", function() {

    atualizarPlanejamento();

});

// Impede o envio do formulário
formularioPlanejamento.addEventListener("submit", function(evento) {

    evento.preventDefault();

});

// ========================================
// MÓDULO DE VENDAS
// ========================================

// Recupera as vendas salvas
let vendas = JSON.parse(
    localStorage.getItem("vendas")
) || [];

let idVendaEdicao = null;

// Abre a tela de vendas
function abrirVendas() {


    document.getElementById("menu-principal")
        .hidden = true;

    document.getElementById("tela-vendas")
        .hidden = false;

    formularioVendas.reset();

    preencherDataVenda();

    preencherMesVendas();

    mostrarEstoque();

    carregarReceitasVenda();

    atualizarEstoqueVenda();

    atualizarResumoVenda();

    validarVenda();

    mostrarVendas();

    limparFormularioDescarte();

    mostrarDescartes();
}

// Retorna ao menu principal
function voltarMenuVendas() {

    document.getElementById("tela-vendas")
        .hidden = true;

    document.getElementById("menu-principal")
        .hidden = false;

    limparFormularioVenda();
}

// Preenche a data atual da venda
function preencherDataVenda() {

    const hoje = new Date();

    const ano = hoje.getFullYear();

    const mes = String(hoje.getMonth() + 1)
        .padStart(2, "0");

    const dia = String(hoje.getDate())
        .padStart(2, "0");

    document.getElementById("data-venda").value =
        `${ano}-${mes}-${dia}`;
}

// Calcula o estoque disponível de uma receita
function calcularEstoque(receitaId) {

    let quantidadeProduzida = 0;

    let quantidadeVendida = 0;

    producoes.forEach(function(producao) {

        if (producao.receitaId === receitaId) {

            quantidadeProduzida +=
                producao.quantidadeDisponivel;

        }
    });

    vendas.forEach(function(venda) {

        if (venda.id === idVendaEdicao) {

            return;

        }

        if (venda.receitaId === receitaId) {

            quantidadeVendida +=
                venda.quantidade;

        }
    });

    let quantidadeDescartada = 0;

    descartes.forEach(function(descarte) {

    if (descarte.receitaId === receitaId) {

        quantidadeDescartada += descarte.quantidade;

    }

});

    return quantidadeProduzida -
        quantidadeVendida -
        quantidadeDescartada;
}

// Exibe o estoque disponível por sabor
function mostrarEstoque() {

    const lista = document.getElementById(
        "lista-estoque"
    );

    lista.innerHTML = "";

    const sabores = new Map();

    producoes.forEach(function(producao) {

        sabores.set(
            producao.receitaId,
            producao.nomeReceita
        );

    });

    sabores.forEach(function(nome, id) {

        const estoque = calcularEstoque(id);

        const card = document.createElement("div");

        card.className = "estoque-card";

        const titulo = document.createElement("h3");

        titulo.textContent = nome;

        const quantidade = document.createElement("h2");

        quantidade.textContent =
            estoque + " unidades";

        quantidade.style.color = estoque > 0
            ? "#38784a"
            : "#c0392b";

        const descricao = document.createElement("p");

        descricao.textContent = estoque > 0
            ? "Disponíveis para venda"
            : "Sem estoque";

        card.append(
            titulo,
            quantidade,
            descricao
        );

        lista.appendChild(card);

    });

    if (sabores.size === 0) {

        lista.textContent =
            "Nenhuma produção registrada.";

    }
}

// Carrega os sabores disponíveis para venda
function carregarReceitasVenda() {

    const seletor = document.getElementById(
        "receita-venda"
    );

    seletor.innerHTML = "";

    const opcaoInicial = document.createElement("option");

    opcaoInicial.value = "";

    opcaoInicial.textContent = "Selecione um sabor";

    seletor.appendChild(opcaoInicial);

    const sabores = new Map();

    producoes.forEach(function(producao) {

        sabores.set(
            producao.receitaId,
            producao.nomeReceita
        );

    });

    sabores.forEach(function(nome, id) {

        const estoque = calcularEstoque(id);

        if (estoque <= 0) {
            return;
        }

        const opcao = document.createElement("option");

        opcao.value = id;

        opcao.textContent =
            nome + " (" + estoque + " disponíveis)";

        seletor.appendChild(opcao);

    });
}

// Exibe o estoque do sabor selecionado
function atualizarEstoqueVenda() {

    const receitaId = document.getElementById(
        "receita-venda"
    ).value;

    const estoque = calcularEstoque(receitaId);

    document.getElementById("estoque-venda")
        .textContent = estoque;
}

document.getElementById("receita-venda")
    .addEventListener("change", function() {

        atualizarEstoqueVenda();

        preencherPrecoVenda();

        atualizarResumoVenda();

        validarVenda();

    });

    // Identifica o formulário de vendas
const formularioVendas = document.getElementById(
    "form-vendas"
);

// Impede temporariamente o envio
// Registra uma venda
formularioVendas.addEventListener("submit", function(evento) {

    evento.preventDefault();

    const valores = calcularVenda();

    if (valores === null) {

        alert("Confira os dados da venda.");

        return;
    }

    const campoData = document.getElementById(
        "data-venda"
    );

    if (!campoData.value) {

        preencherDataVenda();

    }

    const lotes = obterLotesVenda(
        valores,
        campoData.value
    );

    if (lotes === null) {

        alert("Estoque insuficiente para a data informada ou edição incompatível com vendas posteriores.");

        return;
    }

    let custoTotal = 0;

    lotes.forEach(function(lote) {

        custoTotal += lote.custoTotal;

    });

    const producao = producoes.find(function(item) {

        return item.receitaId === valores.receitaId;

    });

    const venda = {

        id: idVendaEdicao === null
        ?crypto.randomUUID()
        :idVendaEdicao,
        data: campoData.value,

        nomeReceita: producao.nomeReceita,

        pagamento: document.getElementById(
            "pagamento-venda"
        ).value,

        ...valores,

        lotes: lotes,

        custoTotal: custoTotal,

        resultadoAntesTaxas:
            valores.valorTotal - custoTotal
    };

    if (idVendaEdicao === null) {

    vendas.push(venda);

} else {

    const indice = vendas.findIndex(function(item) {

        return item.id === idVendaEdicao;

    });

    if (indice === -1) {

        alert("Venda não encontrada.");

        return;
    }

    vendas[indice] = venda;
}

    localStorage.setItem(
        "vendas",
        JSON.stringify(vendas)
    );

    limparFormularioVenda();

    mostrarEstoque();

    mostrarVendas();

    alert("Venda registrada com sucesso!");
});

// Preenche o preço de venda automaticamente
function preencherPrecoVenda() {

    const receitaId = document.getElementById(
        "receita-venda"
    ).value;

    const campoPreco = document.getElementById(
        "preco-unitario-venda"
    );

    campoPreco.value = "";

    const precificacao = precificacoes.find(function(item) {

        return item.receitaId === receitaId;

    });

    if (!precificacao) {
        return;
    }

    if (precificacao.precoPraticado > 0) {

        campoPreco.value =
            precificacao.precoPraticado.toFixed(2);

    } else {

        const valores = calcularPrecificacaoSalva(
            precificacao
        );

        if (valores !== null) {

            campoPreco.value =
                valores.precoSugerido.toFixed(2);

        }
    }
}

// Calcula os valores da venda
function calcularVenda() {

    const receitaId = document.getElementById(
        "receita-venda"
    ).value;

    const quantidade = Number(document.getElementById(
        "quantidade-venda"
    ).value);

    const precoUnitario = Number(document.getElementById(
        "preco-unitario-venda"
    ).value);

    const desconto = Number(document.getElementById(
        "desconto-venda"
    ).value);

    const estoque = calcularEstoque(receitaId);

    if (
        !receitaId ||
        !Number.isInteger(quantidade) ||
        quantidade <= 0 ||
        quantidade > estoque ||
        !Number.isFinite(precoUnitario) ||
        precoUnitario <= 0 ||
        !Number.isFinite(desconto) ||
        desconto < 0
    ) {
        return null;
    }

    const valorBruto = Math.round(
        quantidade * precoUnitario * 100
    ) / 100;

    if (desconto > valorBruto) {
        return null;
    }

    const valorTotal = Math.round(
        (valorBruto - desconto) * 100
    ) / 100;

    return {
        receitaId: receitaId,
        quantidade: quantidade,
        precoUnitario: precoUnitario,
        desconto: desconto,
        valorBruto: valorBruto,
        valorTotal: valorTotal
    };
}

// Atualiza o resumo financeiro da venda
function atualizarResumoVenda() {

    const valores = calcularVenda();

    const campoBruto = document.getElementById(
        "valor-bruto-venda"
    );

    const campoDesconto = document.getElementById(
        "valor-desconto-venda"
    );

    const campoTotal = document.getElementById(
        "valor-total-venda"
    );

    if (valores === null) {

        campoBruto.textContent = "—";

        campoDesconto.textContent = "—";

        campoTotal.textContent = "—";

        return;
    }

    campoBruto.textContent =
        formatarMoeda(valores.valorBruto);

    campoDesconto.textContent =
        formatarMoeda(valores.desconto);

    campoTotal.textContent =
        formatarMoeda(valores.valorTotal);
}

// Valida os dados informados na venda
function validarVenda() {

    const aviso = document.getElementById(
        "aviso-venda"
    );

    const receitaId = document.getElementById(
        "receita-venda"
    ).value;

    const quantidade = Number(document.getElementById(
        "quantidade-venda"
    ).value);

    const preco = Number(document.getElementById(
        "preco-unitario-venda"
    ).value);

    const desconto = Number(document.getElementById(
        "desconto-venda"
    ).value);

    const estoque = calcularEstoque(receitaId);

    aviso.hidden = true;

    if (!receitaId) {
        return;
    }

    if (quantidade > estoque) {

        aviso.textContent =
            "Quantidade superior ao estoque disponível.";

        aviso.hidden = false;

        return;
    }

    if (desconto > Math.round(quantidade * preco * 100) / 100) {

        aviso.textContent =
            "O desconto não pode ser superior ao valor da venda.";

        aviso.hidden = false;

        return;
    }

    if (quantidade < 0 || preco < 0 || desconto < 0) {

        aviso.textContent =
            "Não é permitido informar valores negativos.";

        aviso.hidden = false;
    }
}

// Atualiza os cálculos em tempo real
formularioVendas.addEventListener("input", function() {

    atualizarResumoVenda();

    validarVenda();

});

// Calcula a quantidade restante de um lote
function calcularEstoqueLote(producaoId) {

    const producao = producoes.find(function(item) {

        return item.id === producaoId;

    });

    if (!producao) {
        return 0;
    }

    let vendidos = 0;

    vendas.forEach(function(venda) {

        if(venda.id===idVendaEdicao){
            return;
        }

        venda.lotes.forEach(function(lote) {

            if (lote.producaoId === producaoId) {

                vendidos += lote.quantidade;

            }
        });
    });

    let descartados = 0;

descartes.forEach(function(descarte) {

    descarte.lotes.forEach(function(lote) {

        if (lote.producaoId === producaoId) {

            descartados += lote.quantidade;

        }

    });

});

    return producao.quantidadeDisponivel -
        vendidos -
        descartados;
}

// Distribui a venda entre os lotes disponíveis
function calcularLotesVenda(receitaId, quantidade, dataVenda) {

    const lotesDisponiveis = producoes.filter(
        function(producao) {

            return producao.receitaId === receitaId &&
                producao.data <= dataVenda &&
                calcularEstoqueLote(producao.id) > 0;

        }
    );

    lotesDisponiveis.sort(function(a, b) {

        return a.data.localeCompare(b.data);

    });

    let restante = quantidade;

    const lotes = [];

    for (const producao of lotesDisponiveis) {

        if (restante === 0) {
            break;
        }

        const estoque = calcularEstoqueLote(
            producao.id
        );

        const quantidadeUtilizada = Math.min(
            estoque,
            restante
        );

        const custoUnitario =
            producao.custoTotal /
            producao.quantidadeDisponivel;

        lotes.push({

            producaoId: producao.id,

            quantidade: quantidadeUtilizada,

            custoUnitario: custoUnitario,

            custoTotal:
                quantidadeUtilizada * custoUnitario

        });

        restante -= quantidadeUtilizada;
    }

    if (restante > 0) {
        return null;
    }

    return lotes;
}

// Verifica se uma produção está vinculada a vendas
function producaoEmUso(id) {

    const possuiVendas = vendas.some(function(venda) {

        return venda.lotes.some(function(lote) {

            return lote.producaoId === id;

        });

    });

    const possuiDescartes = descartes.some(
        function(descarte) {

            return descarte.lotes.some(function(lote) {

                return lote.producaoId === id;

            });

        }
    );

    return possuiVendas || possuiDescartes;
}

// Limpa o formulário de venda
function limparFormularioVenda() {

    idVendaEdicao = null;

    formularioVendas.reset();

    document.getElementById("receita-venda")
        .disabled = false;

    document.getElementById("titulo-venda")
        .textContent = "Registrar venda";

    document.getElementById("botao-registrar-venda")
        .textContent = "Registrar venda";

    document.getElementById("botao-cancelar-venda")
        .hidden = true;

    preencherDataVenda();

    carregarReceitasVenda();

    atualizarEstoqueVenda();

    atualizarResumoVenda();

    validarVenda();

    mostrarEstoque();

    carregarReceitasDescarte();

    atualizarResumoDescarte();
}

// Exibe as vendas cadastradas
function mostrarVendas() {

    atualizarResumoMensalVendas();

    const lista = document.getElementById(
        "lista-vendas"
    );

    const pesquisa = document.getElementById(
    "pesquisa-vendas"
    ).value.toLowerCase().trim();

    lista.innerHTML = "";

    const ordenadas = [...vendas].reverse();

    ordenadas.forEach(function(venda) {

        if (
            !venda.nomeReceita.toLowerCase().includes(pesquisa) &&
            !formatarData(venda.data).includes(pesquisa) &&
            !venda.pagamento.toLowerCase().includes(pesquisa)
        ) {
        return;
}

        const card = document.createElement("div");

        card.className = "ingrediente-card";

        const titulo = document.createElement("h3");

        titulo.textContent = venda.nomeReceita;

        const data = document.createElement("p");

        data.textContent = "Data: " +
            formatarData(venda.data);

        const quantidade = document.createElement("p");

        quantidade.textContent =
            "Quantidade vendida: " + venda.quantidade;

        const pagamento = document.createElement("p");

        pagamento.textContent =
            "Pagamento: " + venda.pagamento;

        const bruto = document.createElement("p");

        bruto.textContent = "Valor bruto: " +
            formatarMoeda(venda.valorBruto);

        const desconto = document.createElement("p");

        desconto.textContent = "Desconto: " +
            formatarMoeda(venda.desconto);

        const total = document.createElement("p");

        total.textContent = "Valor da venda: " +
            formatarMoeda(venda.valorTotal);

        const custo = document.createElement("p");

        custo.textContent = "Custo dos cookies vendidos: " +
            formatarMoeda(venda.custoTotal);

        const resultado = document.createElement("p");

        resultado.textContent = "Resultado antes das taxas: " +
            formatarMoeda(venda.resultadoAntesTaxas);

        resultado.style.color =
            venda.resultadoAntesTaxas >= 0
            ? "#38784a"
            : "#c0392b";

        // Botão de edição
    const botaoEditar = document.createElement("button");

    botaoEditar.textContent = "Editar";

    botaoEditar.className = "botao-editar";

    botaoEditar.onclick = function() {

        editarVenda(venda.id);

    };

        // Botão de exclusão da venda
    const botaoExcluir = document.createElement("button");

    botaoExcluir.textContent = "Excluir";

    botaoExcluir.className = "botao-excluir";

    botaoExcluir.onclick = function() {

        excluirVenda(venda.id);

};

        card.append(
            titulo,
            data,
            quantidade,
            pagamento,
            bruto,
            desconto,
            total,
            custo,
            resultado,
            botaoEditar,
            botaoExcluir
        );

        lista.appendChild(card);

    });
}

// Exclui uma venda e devolve os cookies ao estoque
function excluirVenda(id) {

    const confirmar = confirm(
        "Deseja realmente excluir esta venda? Os cookies retornarão ao estoque."
    );

    if (!confirmar) {
        return;
    }

    vendas = vendas.filter(function(item) {

        return item.id !== id;

    });

    localStorage.setItem(
        "vendas",
        JSON.stringify(vendas)
    );

    limparFormularioVenda();

    mostrarEstoque();

    mostrarVendas();
}

// Pesquisa de vendas em tempo real
document.getElementById("pesquisa-vendas")
    .addEventListener("input", function() {

        mostrarVendas();

    });

// Edita uma venda cadastrada
function editarVenda(id) {

    const venda = vendas.find(function(item) {

        return item.id === id;

    });

    if (!venda) {
        return;
    }

    idVendaEdicao = id;

    carregarReceitasVenda();

    document.getElementById("data-venda").value =
        venda.data;

    document.getElementById("receita-venda").value =
        venda.receitaId;

    document.getElementById("receita-venda")
        .disabled = true;

    document.getElementById("quantidade-venda").value =
        venda.quantidade;

    document.getElementById("preco-unitario-venda").value =
        venda.precoUnitario;

    document.getElementById("desconto-venda").value =
        venda.desconto;

    document.getElementById("pagamento-venda").value =
        venda.pagamento || "nao-informado";

    document.getElementById("titulo-venda")
        .textContent = "Editar venda";

    document.getElementById("botao-registrar-venda")
        .textContent = "Salvar alterações";

    document.getElementById("botao-cancelar-venda")
        .hidden = false;

    atualizarEstoqueVenda();

    atualizarResumoVenda();

    validarVenda();

    atualizarResumoDescarte();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Preserva os lotes originais durante a edição
function obterLotesVenda(valores, dataVenda) {

    const original = vendas.find(function(item) {

        return item.id === idVendaEdicao;

    });

    if (original) {

        if (
            original.quantidade === valores.quantidade &&
            original.data === dataVenda
        ) {

            return original.lotes;

        }

        const possuiVendaPosterior = vendas.some(
            function(item) {

                return item.receitaId === original.receitaId &&
                    item.id !== original.id &&
                    vendas.indexOf(item) > vendas.indexOf(original);

            }
        );

        if (possuiVendaPosterior) {

            return null;

        }
    }

    return calcularLotesVenda(
        valores.receitaId,
        valores.quantidade,
        dataVenda
    );
}

// ========================================
// RESUMO MENSAL DE VENDAS
// ========================================

// Preenche automaticamente o mês atual
function preencherMesVendas() {

    const hoje = new Date();

    const ano = hoje.getFullYear();

    const mes = String(hoje.getMonth() + 1)
        .padStart(2, "0");

    document.getElementById("mes-vendas").value =
        `${ano}-${mes}`;
}

// Calcula os indicadores mensais de vendas
function calcularResumoMensalVendas() {

    const mes = document.getElementById(
        "mes-vendas"
    ).value;

    const vendasMes = vendas.filter(function(venda) {

        return mes && venda.data.startsWith(mes);

    });

    let quantidade = 0;
    let faturamentoBruto = 0;
    let descontos = 0;
    let faturamento = 0;
    let cmv = 0;

    const sabores = new Map();

    vendasMes.forEach(function(venda) {

        quantidade += venda.quantidade;

        faturamentoBruto += venda.valorBruto;

        descontos += venda.desconto;

        faturamento += venda.valorTotal;

        cmv += venda.custoTotal;

        const sabor = sabores.get(venda.receitaId) || {
            nome: venda.nomeReceita,
            quantidade: 0
        };

        sabor.quantidade += venda.quantidade;

        sabores.set(venda.receitaId, sabor);

    });

    const resultado = faturamento - cmv;

    const margem = faturamento > 0
        ? (resultado / faturamento) * 100
        : null;

    const ticketMedio = vendasMes.length > 0
        ? faturamento / vendasMes.length
        : 0;

    let saborMaisVendido = "—";

    let maiorQuantidade = 0;

    sabores.forEach(function(sabor) {

        if (sabor.quantidade > maiorQuantidade) {

            maiorQuantidade = sabor.quantidade;

            saborMaisVendido = sabor.nome;

        } else if (sabor.quantidade === maiorQuantidade) {

            saborMaisVendido += " / " + sabor.nome;

        }

    });

    return {

        totalVendas: vendasMes.length,

        quantidade: quantidade,

        faturamentoBruto: faturamentoBruto,

        descontos: descontos,

        faturamento: faturamento,

        cmv: cmv,

        resultado: resultado,

        margem: margem,

        ticketMedio: ticketMedio,

        saborMaisVendido: saborMaisVendido,

        maiorQuantidade: maiorQuantidade
    };
}

// Atualiza o painel mensal de vendas
function atualizarResumoMensalVendas() {

    const valores = calcularResumoMensalVendas();

    document.getElementById("mensal-total-vendas")
        .textContent = valores.totalVendas;

    document.getElementById("mensal-cookies-vendidos")
        .textContent = valores.quantidade;

    document.getElementById("mensal-faturamento-bruto")
        .textContent = formatarMoeda(
            valores.faturamentoBruto
        );

    document.getElementById("mensal-descontos")
        .textContent = formatarMoeda(
            valores.descontos
        );

    document.getElementById("mensal-faturamento-vendas")
        .textContent = formatarMoeda(
            valores.faturamento
        );

    document.getElementById("mensal-cmv")
        .textContent = formatarMoeda(
            valores.cmv
        );

    const campoResultado = document.getElementById(
        "mensal-resultado-vendas"
    );

    campoResultado.textContent =
        formatarMoeda(valores.resultado);

    campoResultado.style.color =
        valores.resultado >= 0
        ? "#38784a"
        : "#c0392b";

    const campoMargem = document.getElementById(
        "mensal-margem-vendas"
    );

    campoMargem.textContent = valores.margem === null
        ? "—"
        : valores.margem.toFixed(2)
            .replace(".", ",") + "%";

    campoMargem.style.color =
        valores.resultado >= 0
        ? "#38784a"
        : "#c0392b";

    document.getElementById("mensal-ticket-medio")
        .textContent = formatarMoeda(
            valores.ticketMedio
        );

    document.getElementById("mensal-sabor-vendido")
        .textContent = valores.maiorQuantidade > 0
        ? valores.saborMaisVendido +
            " (" + valores.maiorQuantidade + " un.)"
        : "—";
}

// Atualiza os indicadores quando o mês mudar
document.getElementById("mes-vendas")
    .addEventListener("change", function() {

        atualizarResumoMensalVendas();

    });

    // ========================================
// CONTROLE DE DESCARTES E BAIXAS
// ========================================

let descartes = JSON.parse(
    localStorage.getItem("descartes")
) || [];

// Carrega os sabores disponíveis para descarte
function carregarReceitasDescarte() {

    const seletor = document.getElementById(
        "receita-descarte"
    );

    seletor.innerHTML = "";

    const opcaoInicial = document.createElement("option");

    opcaoInicial.value = "";

    opcaoInicial.textContent = "Selecione um sabor";

    seletor.appendChild(opcaoInicial);

    const sabores = new Map();

    producoes.forEach(function(producao) {

        sabores.set(
            producao.receitaId,
            producao.nomeReceita
        );

    });

    sabores.forEach(function(nome, id) {

        const estoque = calcularEstoque(id);

        if (estoque <= 0) {
            return;
        }

        const opcao = document.createElement("option");

        opcao.value = id;

        opcao.textContent =
            nome + " (" + estoque + " disponíveis)";

        seletor.appendChild(opcao);

    });
}

function preencherDataDescarte() {

    const hoje = new Date();

    const ano = hoje.getFullYear();

    const mes = String(hoje.getMonth() + 1)
        .padStart(2, "0");

    const dia = String(hoje.getDate())
        .padStart(2, "0");

    document.getElementById("data-descarte").value =
        `${ano}-${mes}-${dia}`;
}

// Calcula os valores da baixa de estoque
function calcularDescarte() {

    if (idVendaEdicao !== null) {
        return null;
    }

    const receitaId = document.getElementById(
        "receita-descarte"
    ).value;

    const quantidade = Number(document.getElementById(
        "quantidade-descarte"
    ).value);

    const data = document.getElementById(
        "data-descarte"
    ).value;

    if (
        !receitaId ||
        !data ||
        !Number.isInteger(quantidade) ||
        quantidade <= 0 ||
        quantidade > calcularEstoque(receitaId)
    ) {
        return null;
    }

    const lotes = calcularLotesVenda(
        receitaId,
        quantidade,
        data
    );

    if (lotes === null) {
        return null;
    }

    let custoTotal = 0;

    lotes.forEach(function(lote) {

        custoTotal += lote.custoTotal;

    });

    return {

        receitaId: receitaId,

        quantidade: quantidade,

        data: data,

        lotes: lotes,

        custoTotal: custoTotal

    };
}

function atualizarResumoDescarte() {

    const receitaId = document.getElementById(
        "receita-descarte"
    ).value;

    const campoEstoque = document.getElementById(
        "estoque-descarte"
    );

    const campoCusto = document.getElementById(
        "custo-descarte"
    );

    if (idVendaEdicao !== null) {

        campoEstoque.textContent = "—";

        campoCusto.textContent = "—";

        return;
    }

    campoEstoque.textContent =
        calcularEstoque(receitaId);

    const valores = calcularDescarte();

    campoCusto.textContent = valores === null
        ? "—"
        : formatarMoeda(valores.custoTotal);
}

const formularioDescartes = document.getElementById(
    "form-descartes"
);

formularioDescartes.addEventListener(
    "input", function() {

        atualizarResumoDescarte();

    }
);

formularioDescartes.addEventListener(
    "submit", function(evento) {

        evento.preventDefault();

        if (idVendaEdicao !== null) {

            alert("Finalize ou cancele a edição da venda primeiro.");

            return;
        }

        const valores = calcularDescarte();

        if (valores === null) {

            alert("Confira a quantidade, a data e o estoque disponível.");

            return;
        }

        const producao = producoes.find(function(item) {

            return item.receitaId === valores.receitaId;

        });

        const descarte = {

            id: crypto.randomUUID(),

            nomeReceita: producao.nomeReceita,

            motivo: document.getElementById(
                "motivo-descarte"
            ).value,

            ...valores

        };

        descartes.push(descarte);

        localStorage.setItem(
            "descartes",
            JSON.stringify(descartes)
        );

        limparFormularioDescarte();

        limparFormularioVenda();

        mostrarEstoque();

        mostrarDescartes();

        alert("Baixa registrada com sucesso!");

    }
);

function limparFormularioDescarte() {

    formularioDescartes.reset();

    preencherDataDescarte();

    carregarReceitasDescarte();

    atualizarResumoDescarte();
}

function mostrarDescartes() {

    const lista = document.getElementById(
        "lista-descartes"
    );

    lista.innerHTML = "";

    const ordenados = [...descartes].reverse();

    ordenados.forEach(function(descarte) {

        const card = document.createElement("div");

        card.className = "ingrediente-card";

        const titulo = document.createElement("h3");

        titulo.textContent = descarte.nomeReceita;

        const data = document.createElement("p");

        data.textContent = "Data: " +
            formatarData(descarte.data);

        const quantidade = document.createElement("p");

        quantidade.textContent = "Quantidade: " +
            descarte.quantidade;

        const motivo = document.createElement("p");

        motivo.textContent = "Motivo: " +
            descarte.motivo;

        const custo = document.createElement("p");

        custo.textContent = "Custo da baixa: " +
            formatarMoeda(descarte.custoTotal);

        custo.style.color = "#c0392b";

        const botaoExcluir = document.createElement("button");

        botaoExcluir.textContent = "Excluir";

        botaoExcluir.className = "botao-excluir";

        botaoExcluir.onclick = function() {

            excluirDescarte(descarte.id);

        };

        card.append(
            titulo,
            data,
            quantidade,
            motivo,
            custo,
            botaoExcluir
        );

        lista.appendChild(card);

    });
}

function excluirDescarte(id) {

    if (idVendaEdicao !== null) {

        alert("Finalize ou cancele a edição da venda primeiro.");

        return;
    }

    const confirmar = confirm(
        "Excluir esta baixa e devolver as unidades ao estoque?"
    );

    if (!confirmar) {
        return;
    }

    descartes = descartes.filter(function(item) {

        return item.id !== id;

    });

    localStorage.setItem(
        "descartes",
        JSON.stringify(descartes)
    );

    limparFormularioDescarte();

    limparFormularioVenda();

    mostrarEstoque();

    mostrarDescartes();
}

// ========================================
// MÓDULO FINANCEIRO
// ========================================

function abrirFinanceiro() {

    document.getElementById("menu-principal")
        .hidden = true;

    document.getElementById("tela-financeiro")
        .hidden = false;

    preencherMesFinanceiro();

    atualizarResumoFinanceiro();

    atualizarEstoqueFinanceiro();

    limparFormularioDespesa();

    mostrarDespesas();
}

function voltarMenuFinanceiro() {

    document.getElementById("tela-financeiro")
        .hidden = true;

    document.getElementById("menu-principal")
        .hidden = false;

    limparFormularioDespesa();
}

function preencherMesFinanceiro() {

    const hoje = new Date();

    const ano = hoje.getFullYear();

    const mes = String(hoje.getMonth() + 1)
        .padStart(2, "0");

    document.getElementById("mes-financeiro").value =
        `${ano}-${mes}`;
}

// Calcula o resultado financeiro mensal
function calcularResumoFinanceiro() {

    const mes = document.getElementById(
        "mes-financeiro"
    ).value;

    const vendasMes = vendas.filter(function(venda) {

        return mes && venda.data.startsWith(mes);

    });

    const descartesMes = descartes.filter(
        function(descarte) {

            return mes && descarte.data.startsWith(mes);

        }
    );

    const producoesMes = producoes.filter(
        function(producao) {

            return mes && producao.data.startsWith(mes);

        }
    );

    let bruto = 0;
    let descontos = 0;
    let faturamento = 0;
    let cmv = 0;
    let custoDescartes = 0;
    let perdasIntegrais = 0;
    let custoProducao = 0;

    vendasMes.forEach(function(venda) {

        bruto += venda.valorBruto;

        descontos += venda.desconto;

        faturamento += venda.valorTotal;

        cmv += venda.custoTotal;

    });

    descartesMes.forEach(function(descarte) {

        custoDescartes += descarte.custoTotal;

    });

    producoesMes.forEach(function(producao) {

        custoProducao += producao.custoTotal;

        if (producao.quantidadeDisponivel === 0) {

            perdasIntegrais += producao.custoTotal;

        }

    });

    const resultadoBruto = faturamento - cmv;

    const resultado = resultadoBruto -
        custoDescartes -
        perdasIntegrais;

    const margem = faturamento > 0
        ? resultado / faturamento * 100
        : null;
        const despesasMes = despesas.filter(function(despesa) {

    return mes && despesa.data.startsWith(mes);

});

let totalDespesas = 0;

despesasMes.forEach(function(despesa) {

    totalDespesas += despesa.valor;

});

const resultadoFinal = resultado - totalDespesas;

const margemFinal = faturamento > 0
    ? resultadoFinal / faturamento * 100
    : null;

    return {

        bruto: bruto,

        descontos: descontos,

        faturamento: faturamento,

        cmv: cmv,

        resultadoBruto: resultadoBruto,

        custoDescartes: custoDescartes,

        perdasIntegrais: perdasIntegrais,

        custoProducao: custoProducao,

        resultado: resultado,

        margem: margem,

        totalDespesas: totalDespesas,

        resultadoFinal: resultadoFinal,

        margemFinal: margemFinal

    };
}

function atualizarResumoFinanceiro() {

    const valores = calcularResumoFinanceiro();

    document.getElementById("financeiro-bruto")
        .textContent = formatarMoeda(valores.bruto);

    document.getElementById("financeiro-descontos")
        .textContent = formatarMoeda(valores.descontos);

    document.getElementById("financeiro-faturamento")
        .textContent = formatarMoeda(valores.faturamento);

    document.getElementById("financeiro-cmv")
        .textContent = formatarMoeda(valores.cmv);

    document.getElementById("financeiro-descartes")
        .textContent = formatarMoeda(valores.custoDescartes);

    document.getElementById("financeiro-perdas")
        .textContent = formatarMoeda(valores.perdasIntegrais);

    document.getElementById("financeiro-producao")
        .textContent = formatarMoeda(valores.custoProducao);

    const campoBruto = document.getElementById(
        "financeiro-resultado-bruto"
    );

    campoBruto.textContent =
        formatarMoeda(valores.resultadoBruto);

    campoBruto.style.color =
        valores.resultadoBruto >= 0
        ? "#38784a"
        : "#c0392b";

    const campoResultado = document.getElementById(
        "financeiro-resultado"
    );

    campoResultado.textContent =
        formatarMoeda(valores.resultado);

    campoResultado.style.color =
        valores.resultado >= 0
        ? "#38784a"
        : "#c0392b";

    const campoMargem = document.getElementById(
        "financeiro-margem"
    );

    campoMargem.textContent =
        valores.margem === null
        ? "—"
        : valores.margem.toFixed(2)
            .replace(".", ",") + "%";

    campoMargem.style.color =
        valores.resultado >= 0
        ? "#38784a"
        : "#c0392b";

    document.getElementById("financeiro-despesas")
    .textContent = formatarMoeda(
        valores.totalDespesas
    );

const campoResultadoFinal = document.getElementById(
    "financeiro-resultado-final"
);

campoResultadoFinal.textContent =
    formatarMoeda(valores.resultadoFinal);

campoResultadoFinal.style.color =
    valores.resultadoFinal >= 0
    ? "#38784a"
    : "#c0392b";

const campoMargemFinal = document.getElementById(
    "financeiro-margem-final"
);

campoMargemFinal.textContent =
    valores.margemFinal === null
    ? "—"
    : valores.margemFinal.toFixed(2)
        .replace(".", ",") + "%";

campoMargemFinal.style.color =
    valores.resultadoFinal >= 0
    ? "#38784a"
    : "#c0392b";

mostrarRentabilidade();
}


// Calcula o valor atual do estoque
function calcularEstoqueFinanceiro() {

    let quantidade = 0;

    let valorEstoque = 0;

    producoes.forEach(function(producao) {

        const estoque = calcularEstoqueLote(
            producao.id
        );

        if (estoque <= 0) {
            return;
        }

        const custoUnitario =
            producao.custoTotal /
            producao.quantidadeDisponivel;

        quantidade += estoque;

        valorEstoque += estoque * custoUnitario;

    });

    return {

        quantidade: quantidade,

        valorEstoque: valorEstoque

    };
}

function atualizarEstoqueFinanceiro() {

    const valores = calcularEstoqueFinanceiro();

    document.getElementById(
        "financeiro-unidades-estoque"
    ).textContent = valores.quantidade;

    document.getElementById(
        "financeiro-valor-estoque"
    ).textContent = formatarMoeda(
        valores.valorEstoque
    );
}

document.getElementById("mes-financeiro")
    .addEventListener("change", function() {

        atualizarResumoFinanceiro();

    });

    // ========================================
// CONTROLE DE DESPESAS ADICIONAIS
// ========================================

let despesas = JSON.parse(
    localStorage.getItem("despesas")
) || [];

let idDespesaEdicao = null;

const formularioDespesas = document.getElementById(
    "form-despesas"
);

function preencherDataDespesa() {

    const hoje = new Date();

    const ano = hoje.getFullYear();

    const mes = String(hoje.getMonth() + 1)
        .padStart(2, "0");

    const dia = String(hoje.getDate())
        .padStart(2, "0");

    document.getElementById("data-despesa").value =
        `${ano}-${mes}-${dia}`;
}

formularioDespesas.addEventListener(
    "submit", function(evento) {

        evento.preventDefault();

        const descricao = document.getElementById(
            "descricao-despesa"
        ).value.trim();

        const categoria = document.getElementById(
            "categoria-despesa"
        ).value;

        const valor = Number(document.getElementById(
            "valor-despesa"
        ).value);

        const campoData = document.getElementById(
            "data-despesa"
        );

        if (
            !descricao ||
            !Number.isFinite(valor) ||
            valor <= 0
        ) {

            alert("Confira os dados da despesa.");

            return;
        }

        if (!campoData.value) {

            preencherDataDespesa();

        }

        const despesa = {

            id: idDespesaEdicao === null
                ? crypto.randomUUID()
                : idDespesaEdicao,

            descricao: descricao,

            categoria: categoria,

            valor: Math.round(valor * 100) / 100,

            data: campoData.value

        };

        if (idDespesaEdicao === null) {

            despesas.push(despesa);

        } else {

            const indice = despesas.findIndex(
                function(item) {

                    return item.id === idDespesaEdicao;

                }
            );

            if (indice === -1) {

                alert("Despesa não encontrada.");

                return;
            }

            despesas[indice] = despesa;
        }

        localStorage.setItem(
            "despesas",
            JSON.stringify(despesas)
        );

        limparFormularioDespesa();

        mostrarDespesas();

        atualizarResumoFinanceiro();

        alert("Despesa salva com sucesso!");

    }
);

function limparFormularioDespesa() {

    idDespesaEdicao = null;

    formularioDespesas.reset();

    preencherDataDespesa();

    document.getElementById("titulo-despesa")
        .textContent = "Registrar despesa adicional";

    document.getElementById("botao-registrar-despesa")
        .textContent = "Registrar despesa";

    document.getElementById("botao-cancelar-despesa")
        .hidden = true;
}

function mostrarDespesas() {

    const lista = document.getElementById(
        "lista-despesas"
    );

    const pesquisa = document.getElementById(
        "pesquisa-despesas"
    ).value.toLowerCase().trim();

    lista.innerHTML = "";

    const ordenadas = [...despesas].reverse();

    ordenadas.forEach(function(despesa) {

        if (
            !despesa.descricao.toLowerCase().includes(pesquisa) &&
            !despesa.categoria.toLowerCase().includes(pesquisa) &&
            !formatarData(despesa.data).includes(pesquisa)
        ) {
            return;
        }

        const card = document.createElement("div");

        card.className = "ingrediente-card";

        const titulo = document.createElement("h3");

        titulo.textContent = despesa.descricao;

        const data = document.createElement("p");

        data.textContent = "Data: " +
            formatarData(despesa.data);

        const categoria = document.createElement("p");

        categoria.textContent =
            "Categoria: " + despesa.categoria;

        const valor = document.createElement("p");

        valor.textContent = "Valor: " +
            formatarMoeda(despesa.valor);

        valor.style.color = "#c0392b";

        const botaoEditar = document.createElement("button");

        botaoEditar.textContent = "Editar";

        botaoEditar.className = "botao-editar";

        botaoEditar.onclick = function() {

            editarDespesa(despesa.id);

        };

        const botaoExcluir = document.createElement("button");

        botaoExcluir.textContent = "Excluir";

        botaoExcluir.className = "botao-excluir";

        botaoExcluir.onclick = function() {

            excluirDespesa(despesa.id);

        };

        card.append(
            titulo,
            data,
            categoria,
            valor,
            botaoEditar,
            botaoExcluir
        );

        lista.appendChild(card);

    });
}

function editarDespesa(id) {

    const despesa = despesas.find(function(item) {

        return item.id === id;

    });

    if (!despesa) {
        return;
    }

    idDespesaEdicao = id;

    document.getElementById("descricao-despesa").value =
        despesa.descricao;

    document.getElementById("categoria-despesa").value =
        despesa.categoria;

    document.getElementById("valor-despesa").value =
        despesa.valor;

    document.getElementById("data-despesa").value =
        despesa.data;

    document.getElementById("titulo-despesa")
        .textContent = "Editar despesa";

    document.getElementById("botao-registrar-despesa")
        .textContent = "Salvar alterações";

    document.getElementById("botao-cancelar-despesa")
        .hidden = false;

    formularioDespesas.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

function excluirDespesa(id) {

    const confirmar = confirm(
        "Deseja realmente excluir esta despesa?"
    );

    if (!confirmar) {
        return;
    }

    if (idDespesaEdicao === id) {

        limparFormularioDespesa();

    }

    despesas = despesas.filter(function(item) {

        return item.id !== id;

    });

    localStorage.setItem(
        "despesas",
        JSON.stringify(despesas)
    );

    mostrarDespesas();

    atualizarResumoFinanceiro();
}

document.getElementById("pesquisa-despesas")
    .addEventListener("input", function() {

        mostrarDespesas();

    });

    // ========================================
// DESEMPENHO POR SABOR
// ========================================

function calcularRentabilidadeSabores() {

    const mes = document.getElementById(
        "mes-financeiro"
    ).value;

    const vendasMes = vendas.filter(function(venda) {

        return mes && venda.data.startsWith(mes);

    });

    const sabores = new Map();

    let totalCookies = 0;

    vendasMes.forEach(function(venda) {

        totalCookies += venda.quantidade;

        if (!sabores.has(venda.receitaId)) {

            sabores.set(venda.receitaId, {

                nome: venda.nomeReceita,

                quantidade: 0,

                faturamento: 0,

                cmv: 0

            });

        }

        const sabor = sabores.get(venda.receitaId);

        sabor.quantidade += venda.quantidade;

        sabor.faturamento += venda.valorTotal;

        sabor.cmv += venda.custoTotal;

    });

    const resultados = Array.from(sabores.values());

    resultados.forEach(function(sabor) {

        sabor.resultado =
            sabor.faturamento - sabor.cmv;

        sabor.margem = sabor.faturamento > 0
            ? sabor.resultado / sabor.faturamento * 100
            : null;

        sabor.participacao = totalCookies > 0
            ? sabor.quantidade / totalCookies * 100
            : 0;

    });

    return resultados;
}

function ordenarRentabilidade(sabores) {

    const criterio = document.getElementById(
        "ordenacao-rentabilidade"
    ).value;

    return [...sabores].sort(function(a, b) {

        const valorA = a[criterio] ?? -Infinity;

        const valorB = b[criterio] ?? -Infinity;

        if (valorA === valorB) {

            return a.nome.localeCompare(b.nome);

        }

        return valorB - valorA;

    });
}

function mostrarRentabilidade() {

    const lista = document.getElementById(
        "lista-rentabilidade"
    );

    lista.innerHTML = "";

    const sabores = ordenarRentabilidade(
        calcularRentabilidadeSabores()
    );

    if (sabores.length === 0) {

        lista.textContent =
            "Nenhuma venda registrada neste mês.";

        return;
    }

    const maiorQuantidade = Math.max(
        ...sabores.map(function(sabor) {

            return sabor.quantidade;

        })
    );

    sabores.forEach(function(sabor, indice) {

        const card = document.createElement("div");

        card.className = "rentabilidade-card";

        const titulo = document.createElement("h3");

        titulo.textContent =
            (indice + 1) + "º - " + sabor.nome;

        const quantidade = document.createElement("p");

        quantidade.textContent =
            "Cookies vendidos: " + sabor.quantidade;

        const barra = document.createElement("div");

        barra.className = "barra-rentabilidade";

        const preenchimento = document.createElement("div");

        preenchimento.className =
            "barra-rentabilidade-preenchimento";

        preenchimento.style.width =
            (sabor.quantidade / maiorQuantidade * 100) + "%";

        barra.appendChild(preenchimento);

        const participacao = document.createElement("p");

        participacao.textContent =
            "Participação nas vendas: " +
            sabor.participacao.toFixed(2)
                .replace(".", ",") + "%";

        const faturamento = document.createElement("p");

        faturamento.textContent =
            "Faturamento: " +
            formatarMoeda(sabor.faturamento);

        const custo = document.createElement("p");

        custo.textContent =
            "CMV: " + formatarMoeda(sabor.cmv);

        const resultado = document.createElement("p");

        resultado.textContent =
            "Resultado das vendas: " +
            formatarMoeda(sabor.resultado);

        resultado.style.color =
            sabor.resultado >= 0
            ? "#38784a"
            : "#c0392b";

        resultado.style.fontWeight = "bold";

        const margem = document.createElement("p");

        margem.textContent = sabor.margem === null
            ? "Margem: —"
            : "Margem: " +
                sabor.margem.toFixed(2)
                    .replace(".", ",") + "%";

        margem.style.color = resultado.style.color;

        card.append(
            titulo,
            quantidade,
            barra,
            participacao,
            faturamento,
            custo,
            resultado,
            margem
        );

        lista.appendChild(card);

    });
}

document.getElementById("ordenacao-rentabilidade")
    .addEventListener("change", function() {

        mostrarRentabilidade();

    });

// ========================================
// CONFIGURAÇÕES E BACKUP
// ========================================

function abrirConfiguracoes() {

    document.getElementById("menu-principal")
        .hidden = true;

    document.getElementById("tela-configuracoes")
        .hidden = false;
}

function voltarMenuConfiguracoes() {

    document.getElementById("tela-configuracoes")
        .hidden = true;

    document.getElementById("menu-principal")
        .hidden = false;
}

const chavesBackup = [

    "ingredientes",
    "receitas",
    "precificacoes",
    "producoes",
    "vendas",
    "descartes",
    "despesas"

];

function exportarBackup() {

    const backup = {

        aplicativo: "Gestão de Cookies",

        versao: 1,

        dataExportacao: new Date().toISOString(),

        dados: {}

    };

    chavesBackup.forEach(function(chave) {

        backup.dados[chave] = JSON.parse(
            localStorage.getItem(chave) || "[]"
        );

    });

    const conteudo = JSON.stringify(
        backup,
        null,
        2
    );

    const arquivo = new Blob(
        [conteudo],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(arquivo);

    const link = document.createElement("a");

    const data = new Date();

    const ano = data.getFullYear();

    const mes = String(data.getMonth() + 1)
        .padStart(2, "0");

    const dia = String(data.getDate())
        .padStart(2, "0");

    link.href = url;

    link.download =
        `backup-cookies-${ano}-${mes}-${dia}.json`;

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(function() {

        URL.revokeObjectURL(url);

    }, 1000);
}

function validarBackup(backup) {

    if (
        !backup ||
        backup.aplicativo !== "Gestão de Cookies" ||
        backup.versao !== 1 ||
        !backup.dados
    ) {
        return false;
    }

    return chavesBackup.every(function(chave) {

        return Array.isArray(backup.dados[chave]) &&
            backup.dados[chave].every(function(item) {

                return item !== null &&
                    typeof item === "object" &&
                    typeof item.id === "string";

            });

    });
}

async function importarBackup() {

    const campoArquivo = document.getElementById(
        "arquivo-backup"
    );

    const arquivo = campoArquivo.files[0];

    if (!arquivo) {

        alert("Selecione um arquivo de backup.");

        return;
    }

    let backup;

    try {

        const conteudo = await arquivo.text();

        backup = JSON.parse(conteudo);

        if (!validarBackup(backup)) {

            alert("Arquivo de backup inválido.");

            return;
        }

    } catch (erro) {

        alert("Não foi possível ler o arquivo.");

        console.error(erro);

        return;
    }

    const confirmar = confirm(
        "A restauração substituirá todos os dados atuais. Deseja continuar?"
    );

    if (!confirmar) {
        return;
    }

    const dadosAnteriores = {};

    chavesBackup.forEach(function(chave) {

        dadosAnteriores[chave] =
            localStorage.getItem(chave);

    });

    try {

        chavesBackup.forEach(function(chave) {

            localStorage.setItem(
                chave,
                JSON.stringify(backup.dados[chave])
            );

        });

    } catch (erro) {

        try {

            chavesBackup.forEach(function(chave) {

                if (dadosAnteriores[chave] === null) {

                    localStorage.removeItem(chave);

                } else {

                    localStorage.setItem(
                        chave,
                        dadosAnteriores[chave]
                    );

                }

            });

            alert("Falha na restauração. Os dados anteriores foram recuperados.");

        } catch (erroRecuperacao) {

            alert("Falha ao recuperar os dados. Utilize uma cópia de backup.");

            console.error(erroRecuperacao);
        }

        console.error(erro);

        return;
    }

    alert("Backup restaurado com sucesso!");

    window.location.reload();
}

document.querySelectorAll("section > button")
    .forEach(function(botao) {

        botao.addEventListener("click", function() {

            window.scrollTo(0, 0);

        });

    });

    // Registra o Service Worker

if ("serviceWorker" in navigator) {

    window.addEventListener("load", function() {

        navigator.serviceWorker.register("./sw.js")

            .then(function() {

                console.log("Service Worker registrado com sucesso!");

            })

            .catch(function(erro) {

                console.error("Erro no Service Worker:", erro);

            });

    });
}

// ========================================
// MEMORIZAÇÃO DA TELA ATUAL
// ========================================

const menuPrincipal = document.getElementById(
    "menu-principal"
);

const telasAplicativo = document.querySelectorAll(
    "main > section"
);

// Salva a tela atualmente aberta
function salvarTelaAtual() {

    const telaAtiva = Array.from(telasAplicativo)
        .find(function(tela) {

            return !tela.hidden;

        });

    sessionStorage.setItem(
        "telaAtual",
        telaAtiva ? telaAtiva.id : "menu-principal"
    );
}

// Monitora as mudanças de tela
const observadorTelas = new MutationObserver(
    salvarTelaAtual
);

telasAplicativo.forEach(function(tela) {

    observadorTelas.observe(tela, {

        attributes: true,

        attributeFilter: ["hidden"]

    });

});

// Restaura a última tela aberta
function restaurarTelaAtual() {

    const tela = sessionStorage.getItem("telaAtual");

    const modulos = {

        "tela-ingredientes": abrirIngredientes,

        "tela-receitas": abrirReceitas,

        "tela-precificacao": abrirPrecificacao,

        "tela-producao": abrirProducao,

        "tela-vendas": abrirVendas,

        "tela-financeiro": abrirFinanceiro,

        "tela-configuracoes": abrirConfiguracoes

    };

    if (modulos[tela]) {

        modulos[tela]();

    }
}

restaurarTelaAtual();