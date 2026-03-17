package com.expensetracker.service;

import com.expensetracker.dto.ExpenseDTO;
import com.expensetracker.dto.ExpenseResponseDTO;
import com.expensetracker.entity.Expense;
import com.expensetracker.entity.User;
import com.expensetracker.repository.ExpenseRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final UserService userService;

    public ExpenseService(ExpenseRepository expenseRepository, UserService userService) {
        this.expenseRepository = expenseRepository;
        this.userService = userService;
    }

    /**
     * Add a new expense.
     */
    public ExpenseResponseDTO addExpense(ExpenseDTO expenseDTO) {
        User user = userService.getUserById(expenseDTO.getUserId());

        Expense expense = Expense.builder()
                .amount(expenseDTO.getAmount())
                .category(expenseDTO.getCategory())
                .description(expenseDTO.getDescription())
                .date(expenseDTO.getDate())
                .user(user)
                .build();

        Expense savedExpense = expenseRepository.save(expense);
        return mapToResponseDTO(savedExpense);
    }

    /**
     * Get all expenses.
     */
    public List<ExpenseResponseDTO> getAllExpenses() {
        return expenseRepository.findAll()
                .stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
    }

    /**
     * Update an existing expense.
     */
    public ExpenseResponseDTO updateExpense(Long id, ExpenseDTO expenseDTO) {
        Expense existingExpense = expenseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Expense not found with id: " + id));

        User user = userService.getUserById(expenseDTO.getUserId());

        existingExpense.setAmount(expenseDTO.getAmount());
        existingExpense.setCategory(expenseDTO.getCategory());
        existingExpense.setDescription(expenseDTO.getDescription());
        existingExpense.setDate(expenseDTO.getDate());
        existingExpense.setUser(user);

        Expense updatedExpense = expenseRepository.save(existingExpense);
        return mapToResponseDTO(updatedExpense);
    }

    /**
     * Delete an expense by ID.
     */
    public void deleteExpense(Long id) {
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Expense not found with id: " + id));
        expenseRepository.delete(expense);
    }

    /**
     * Map Expense entity to ExpenseResponseDTO.
     */
    private ExpenseResponseDTO mapToResponseDTO(Expense expense) {
        return ExpenseResponseDTO.builder()
                .id(expense.getId())
                .amount(expense.getAmount())
                .category(expense.getCategory())
                .description(expense.getDescription())
                .date(expense.getDate())
                .userId(expense.getUser().getId())
                .userName(expense.getUser().getName())
                .build();
    }
}
