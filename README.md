# Meu Cartão de Negócios Digital

Este é um site simples que exibe meu cartão de negócios digital com um QR code que pode ser escaneado para salvar meus contatos.

## Como usar

1. O site já está configurado para ser hospedado no GitHub Pages
2. O QR code é gerado automaticamente com minhas informações de contato
3. Para personalizar, edite o arquivo `index.html`

## Personalização

Para alterar as informações de contato, edite a seguinte parte do código no arquivo `index.html`:

```javascript
const qr = new QRCode(document.getElementById("qrcode"), {
    text: "MECARD:N:Seu Nome;TEL:+351123456789;EMAIL:seu@email.com;;",
    width: 200,
    height: 200,
    colorDark : "#000000",
    colorLight : "#ffffff",
    correctLevel : QRCode.CorrectLevel.H
});
```

E também atualize as informações de contato na seção HTML correspondente.
