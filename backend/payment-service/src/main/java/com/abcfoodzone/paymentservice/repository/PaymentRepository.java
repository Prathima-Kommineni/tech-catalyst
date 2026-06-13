package com.abcfoodzone.paymentservice.repository;

import com.abcfoodzone.paymentservice.model.Payment;
import com.abcfoodzone.paymentservice.model.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Optional<Payment> findByOrderId(Long orderId);

    List<Payment> findByStatusAndExpiresAtBefore(PaymentStatus status, LocalDateTime time);
}
