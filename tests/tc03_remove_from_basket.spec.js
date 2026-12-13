const { test, expect } = require('@playwright/test');

test('JS-TC-03: Удаление последней позиции Apple Juice с количеством 2', async ({ page }) => {
    const productName = 'Apple Juice (1000ml)';
    const basketBtn = page.getByRole('button', { name: 'Show the shopping cart' });
    const basketCounter = basketBtn.locator('.fa-layers-counter');
    const basketTable = page.getByRole('table');
    const productRows = basketTable.locator('mat-row');
    const appleRow = productRows.filter({ has: page.getByText(productName, { exact: true }) });
    const quantityCell = appleRow.locator('.cdk-column-quantity');
    const totalPrice = page.locator('#price');
    const checkoutBtn = page.getByRole('button', { name: 'Checkout', exact: true });

    await test.step('Добавляем Apple Juice в пустую гостевую корзину', async () => {
        // Открываем каталог и закрываем приветственное окно и баннер cookies.
        await page.goto('/#/');
        await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
        await page.getByRole('button', { name: 'dismiss cookie message' }).click();

        // Проверяем начальное значение счётчика в шапке.
        await expect(basketCounter).toHaveText('0');

        // Нажимаем Add to Basket именно в карточке Apple Juice.
        const appleJuiceCard = page.locator('mat-card').filter({ hasText: productName });
        await appleJuiceCard.getByLabel('Add to Basket').click();

        // Дожидаемся обновления счётчика перед переходом в корзину.
        await expect(basketCounter).toHaveText('1');
        await basketBtn.click();
        await expect(page).toHaveURL(/#\/basket$/);
        await expect(page.getByRole('heading', { name: 'Your Basket (anonymous)' })).toBeVisible();
    });

    await test.step('Готовим единственную позицию с количеством 2', async () => {
        // Проверяем, что в корзине только Apple Juice и его количество равно 1.
        await expect(productRows).toHaveCount(1);
        await expect(appleRow).toBeVisible();
        await expect(quantityCell).toHaveText('1');

        // У кнопок «+» и «−» нет текстовых подписей, поэтому выбираем «+» по значку.
        const increaseBtn = quantityCell.getByRole('button').filter({ has: page.locator('.fa-plus-square') });
        await increaseBtn.click();

        // Обе единицы должны находиться в одной строке, а сумма — учитывать обе.
        await expect(quantityCell).toHaveText('2');
        await expect(productRows).toHaveCount(1);
        await expect(totalPrice).toHaveText('Total Price: 3.98¤');
        await expect(checkoutBtn).toBeEnabled();
    });

    await test.step('Удаляем всю позицию одним нажатием и проверяем пустую корзину', async () => {
        // Нажимаем кнопку удаления в строке Apple Juice.
        const removeBtn = appleRow.locator('.cdk-column-remove').getByRole('button');
        await removeBtn.click();

        // 1. Таблица осталась на экране, но в ней нет ни одной товарной строки.
        await expect(basketTable).toBeVisible();
        await expect(productRows).toHaveCount(0);

        // 2. Итоговая стоимость и счётчик товаров в шапке обнулились.
        await expect(totalPrice).toBeVisible();
        await expect(totalPrice).toHaveText(/^Total Price:\s*0(?:\.00)?\s*¤$/);
        await expect(basketCounter).toHaveText('0');

        // 3. Кнопка Checkout видна, но перейти к оформлению заказа нельзя.
        await expect(checkoutBtn).toBeVisible();
        await expect(checkoutBtn).toBeDisabled();
    });
});
